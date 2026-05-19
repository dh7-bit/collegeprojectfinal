from flask import Blueprint, app,request,jsonify
import cv2
from io import BytesIO
import base64
from PIL import Image
from flask_jwt_extended import jwt_required,get_jwt_identity
import numpy as np
from idembedding import get_embeddings
from faceembedding import get_embedding
import pickle
import torch.nn.functional as F
from crop import crop 
from align import align_face
import jwt
idverify = Blueprint("id", __name__)
@idverify.route("/verify", methods=["POST"])
@jwt_required()
def verify():
    print("\n================ NEW REQUEST ================")
    email=get_jwt_identity()
    print(email)
    print("[STEP 0] Getting request data")
    data = request.get_json()
    image_data = data.get("image")

    if not image_data:
        print("[ERROR] No image received")
        return jsonify({"error": "No image received"}), 400

    print("[STEP 0] Image received ✔")

        # ======================
        # STEP 1: DECODE IMAGE
        # ======================
    print("[STEP 1] Decoding image")
    header, encoded = image_data.split(",", 1)
    image_bytes = base64.b64decode(encoded)

    image = Image.open(BytesIO(image_bytes))
    image = np.array(image)
    image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
    frontendembedding=get_embeddings(image)
    with open('idcardembedding.pkl','rb')as f:
        idcardembedding=pickle.load(f)
    id_score = F.cosine_similarity(frontendembedding, idcardembedding, dim=0).item()    
    print(id_score)
    if id_score>=0.84:
        crops,x1,y1,x2,y2=crop(image)
        aligns=align_face(crops)
        embedding=get_embedding(aligns)
        print(embedding.shape)
        with open(f'picklefiles/{email}.pkl','wb') as f:
            pickle.dump(embedding,f)
        return jsonify({"mssg":"verified"})
    else:
        return jsonify({"mssg":"not verified"}),401