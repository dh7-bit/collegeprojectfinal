import requests
import flask
import numpy as np
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
import cv2
from crop import crop
from align import align_face
from faceembedding import get_embedding
import faiss
import pickle
withoutidcard = Blueprint('liveid', __name__)
index = faiss.read_index("faiss_index.index")
@withoutidcard.route('/videonormal', methods=['POST'])
@jwt_required()
def withoutidcards():

    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return jsonify({
            "error": "Camera not opened"
        }), 500

    while True:

        ret, frame = cap.read()

        if not ret:
            break
        try:
            crops,x1,y1,x2,y2 = crop(frame)
            
            if crops is not None:

                aligns = align_face(crops)

                if aligns is not None:

                    embeddings = get_embedding(aligns)
                    shaping = embeddings.reshape(1, -1)

                    embeddings = np.vstack(shaping).astype('float32')

                    embeddings = embeddings / np.linalg.norm(
                embeddings,
                axis=1,
                keepdims=True
            )
                D, I = index.search(embeddings, 1)

                score = D[0][0]

                idx = I[0][0]
                with open('personal_details.pkl','rb') as f:
                    hacking=pickle.load(f)
                email=hacking[idx]['email']
                name = email.split("@")[0]
                if score<0.1:
                    cv2.rectangle(
                    frame,
                    (x1, y1),
                    (x2, y2),
                    (0, 255, 0),
                    2
                )
                    cv2.putText(
                    frame,
                    name,
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    1,
                    (0, 255, 0),
                    2
                )
                cv2.imshow('live feed',frame)




        except Exception as e:
            print(e)

        # IMPORTANT
        key = cv2.waitKey(1) & 0xFF

        if key == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

    return jsonify({
        "mssg": "good"
    })