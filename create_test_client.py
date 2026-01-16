#!/usr/bin/env python3
"""
Script pour créer un client test pour l'application client
"""

import requests
import json
import bcrypt
import base64
import sys

# Configuration
API_BASE_URL = "http://78.47.72.137:8030/api/v1"

# Données du client test
TEST_CLIENT = {
    "type": "ordinary",
    "first_name": "Test",
    "last_name": "Client",
    "username": "testclient",
    "phone": "+224612345678",
    "email": "test.client@example.com",
    "id_type_id": 1,
    "id_number": "12345678",
    "face_photo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "id_photo_recto": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "id_photo_verso": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "password": "Password123!",
    "pin": "0000"
}

def hash_password(password):
    """Hasher un mot de passe avec bcrypt"""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def create_test_client():
    """Créer un client test"""
    
    print("=" * 60)
    print("Création d'un client test pour app-client")
    print("=" * 60)
    
    # Hasher les credentials
    print("\n[1] Hachage des credentials...")
    password_hash = hash_password(TEST_CLIENT["password"])
    pin_hash = hash_password(TEST_CLIENT["pin"])
    
    print(f"  ✓ Password hasé")
    print(f"  ✓ PIN hasé")
    
    # Préparer la requête
    payload = {
        "type": TEST_CLIENT["type"],
        "first_name": TEST_CLIENT["first_name"],
        "last_name": TEST_CLIENT["last_name"],
        "username": TEST_CLIENT["username"],
        "phone": TEST_CLIENT["phone"],
        "email": TEST_CLIENT["email"],
        "id_type_id": TEST_CLIENT["id_type_id"],
        "id_number": TEST_CLIENT["id_number"],
        "face_photo": TEST_CLIENT["face_photo"],
        "id_photo_recto": TEST_CLIENT["id_photo_recto"],
        "id_photo_verso": TEST_CLIENT["id_photo_verso"],
        "password_hash": password_hash,
        "pin_hash": pin_hash
    }
    
    print(f"\n[2] Payload envoyé:\n{json.dumps(payload, indent=2)}\n")
    
    # Soumettre la demande
    print("[3] Soumission de la demande d'approbation...")
    try:
        response = requests.post(
            f"{API_BASE_URL}/clients/approvals",
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        print(f"  Status: {response.status_code}")
        print(f"  Response: {response.text[:500]}")
        
        if response.status_code in [200, 201]:
            result = response.json()
            print(f"\n  ✓ Demande soumise avec succès!")
            print(f"  ID: {result.get('id')}")
            print(f"  Statut: {result.get('status')}")
            
            print("\n" + "=" * 60)
            print("INFORMATIONS DE CONNEXION")
            print("=" * 60)
            print(f"Téléphone: {TEST_CLIENT['phone']}")
            print(f"Mot de passe: {TEST_CLIENT['password']}")
            print(f"Code PIN: {TEST_CLIENT['pin']}")
            print("=" * 60)
            print("\nNote: La demande doit être approuvée via l'admin-app")
            print("=" * 60)
            
            return True
        else:
            print(f"  ✗ Erreur {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"  ✗ Erreur de connexion: {e}")
        return False

if __name__ == "__main__":
    success = create_test_client()
    sys.exit(0 if success else 1)

