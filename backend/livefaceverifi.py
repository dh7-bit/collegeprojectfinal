from flask import Blueprint, request, jsonify
import base64
import numpy as np
import cv2
import pickle
from io import BytesIO
from PIL import Image
from crop import crop
from align import align_face
from faceembedding import get_embedding
from flask_jwt_extended import jwt_required, get_jwt_identity
import faiss
from openpyxl import load_workbook, Workbook
from datetime import datetime
import os

liveverify = Blueprint("liveverify", __name__)

index = faiss.read_index("faiss_index.index")

with open('personal_details.pkl', 'rb') as f:
    datas = pickle.load(f)


@liveverify.route("/live-verify", methods=["POST"])
@jwt_required()
def live_verify():

    email = get_jwt_identity()

    print("USER:", email)

    data = request.get_json()

    image_data = data.get("image")

    if not image_data:

        return jsonify({
            "msg": "No image received"
        }), 400

    # ======================
    # Decode image
    # ======================

    header, encoded = image_data.split(",", 1)

    img_bytes = base64.b64decode(encoded)

    image = Image.open(BytesIO(img_bytes))

    image = np.array(image)

    image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

    try:

        # ======================
        # Face embedding
        # ======================

        crops,x1,y1,x2,y2 = crop(image)

        if crops is None:

            return jsonify({
                "msg": "No face detected"
            }), 400

        aligns = align_face(crops)

        embedd = get_embedding(aligns)

        # ======================
        # Load stored embedding
        # ======================

        with open(f'picklefiles/{email}.pkl', 'rb') as f:

            stored = pickle.load(f)

        if isinstance(stored, dict):

            stored = stored["embedding"]

        # ======================
        # Convert to numpy
        # ======================

        a = np.array(stored, dtype=np.float32).flatten()

        b = np.array(embedd, dtype=np.float32).flatten()

        # ======================
        # Normalize
        # ======================

        a = a / np.linalg.norm(a)

        b = b / np.linalg.norm(b)

        # ======================
        # Cosine similarity
        # ======================

        cos_sim = np.dot(a, b)

        print("SCORE:", cos_sim)

        # ======================
        # Face matched
        # ======================

        if cos_sim >= 0.92:

            shaping = embedd.reshape(1, -1)

            embeddings = np.vstack(shaping).astype('float32')

            embeddings = embeddings / np.linalg.norm(
                embeddings,
                axis=1,
                keepdims=True
            )

            # ======================
            # FAISS search
            # ======================

            D, I = index.search(embeddings, 1)

            score = D[0][0]

            idx = I[0][0]

            print("[STEP 4] Face similarity:", score)

            print("[STEP 4] Index:", idx)

            matched_email = datas[idx]['email']

            print("MATCHED EMAIL:", matched_email)

            # ======================
            # Attendance Excel
            # ======================

            excel_file = "newattedanceverified.xlsx"

            current_datetime = datetime.now()

            current_datetime_str = current_datetime.strftime(
                "%Y-%m-%d %H:%M:%S"
            )

            today_date = current_datetime.strftime("%Y-%m-%d")

            # ======================
            # Create Excel if not exists
            # ======================

            if not os.path.exists(excel_file):

                wb = Workbook()

                ws = wb.active

                ws.append(["Email", "DateTime"])

                ws.append([
                    matched_email,
                    current_datetime_str
                ])

                wb.save(excel_file)

                msg = "✅ Face Matched | Attendance marked successfully"

                print(msg)

            else:

                wb = load_workbook(excel_file)

                ws = wb.active

                already_present_today = False

                # ======================
                # Check today's attendance
                # ======================

                for row in ws.iter_rows(
                    min_row=2,
                    values_only=True
                ):

                    stored_email = row[0]

                    stored_datetime = str(row[1])

                    stored_date = stored_datetime.split(" ")[0]

                    if (
                        stored_email == matched_email
                        and stored_date == today_date
                    ):

                        already_present_today = True

                        break

                # ======================
                # Add attendance
                # ======================

                if not already_present_today:

                    ws.append([
                        matched_email,
                        current_datetime_str
                    ])

                    wb.save(excel_file)

                    msg = "✅ Face Matched | Attendance marked successfully"
                    os.remove(f'picklefiles/{email}.pkl')
                    print(msg)
    

                else:

                    msg = "✅ Face Matched | Attendance already marked today"
                    os.remove(f'picklefiles/{email}.pkl')
                    print(msg)

            return jsonify({

                "msg": msg,

                "score": float(cos_sim),

                "email": matched_email

            })

        else:

            return jsonify({

                "msg": "❌ Face Not Matched",

                "score": float(cos_sim)

            }),401

    except Exception as e:

        print("ERROR:", e)

        return jsonify({

            "msg": "Server error",

            "error": str(e)

        }), 500