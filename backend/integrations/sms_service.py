# integrations/sms_service.py
import os
import requests
import re
from datetime import datetime

class SMSService:
    """Send SMS via Twilio or Africel"""

    def __init__(self):
        self.provider = os.getenv('SMS_PROVIDER', 'twilio')
        self.api_key = os.getenv('SMS_API_KEY')
        self.api_url = os.getenv('SMS_API_URL')
        self.from_number = os.getenv('SMS_FROM_NUMBER', '+221XXXXXXXXX')

    def send_sms(self, to_number, message):
        if not self._validate_phone(to_number):
            return {'status': 'error', 'message': 'Numéro invalide'}
        try:
            if self.provider == 'twilio':
                return self._send_twilio(to_number, message)
            elif self.provider == 'africel':
                return self._send_africel(to_number, message)
            else:
                return {'status': 'error', 'message': 'Fournisseur inconnu'}
        except Exception as e:
            return {'status': 'error', 'message': str(e)}

    def _send_twilio(self, to_number, message):
        auth_token = os.getenv('SMS_AUTH_TOKEN')
        print(f"[SMS Debug] Attempting Twilio send to {to_number}...")
        response = requests.post(
            f"https://api.twilio.com/2010-04-01/Accounts/{self.api_key}/Messages.json",
            auth=(self.api_key, auth_token),
            data={'From': self.from_number, 'To': to_number, 'Body': message}
        )
        print(f"[SMS Debug] Twilio Response: {response.status_code} - {response.text}")
        return {
            'status': 'success' if response.status_code == 201 else 'error',
            'message_id': response.json().get('sid') if response.status_code == 201 else None,
            'timestamp': datetime.now().isoformat()
        }

    def _send_africel(self, to_number, message):
        print(f"[SMS Debug] Attempting Africel send to {to_number}...")
        response = requests.post(
            self.api_url,
            json={'to': to_number, 'message': message, 'apikey': self.api_key}
        )
        print(f"[SMS Debug] Africel Response: {response.status_code} - {response.text}")
        return {
            'status': 'success' if response.status_code == 200 else 'error',
            'message_id': response.json().get('messageId') if response.status_code == 200 else None,
            'timestamp': datetime.now().isoformat()
        }

    def _validate_phone(self, phone):
        pattern = r'^\+?[\d\s\-()]{7,}$'
        return re.match(pattern, phone) is not None

    def send_delivery_confirmation(self, client_phone, agent_name, delivery_id):
        message = f"ESSIVI: Livraison {delivery_id} effectuée par {agent_name}."
        return self.send_sms(client_phone, message)
