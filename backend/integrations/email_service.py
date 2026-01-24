# integrations/email_service.py
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime

class EmailService:
    """Send emails via SMTP or Mock"""

    def __init__(self):
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', 587))
        self.smtp_user = os.getenv('SMTP_USER')
        self.smtp_pass = os.getenv('SMTP_PASSWORD', '').replace(' ', '')
        self.from_email = os.getenv('SMTP_FROM', 'noreply@essivi.com')
        env_mock = os.getenv('EMAIL_MOCK', 'true')
        self.is_mock = env_mock.lower() == 'true'
        print(f"[Email Debug] Init: SERVER={self.smtp_server}, PORT={self.smtp_port}, USER={self.smtp_user}, MOCK={self.is_mock} (env: {env_mock})")

    def send_email(self, to_email, subject, body):
        if self.is_mock:
            print("\n" + "*"*60)
            print(f"  [EMAIL MOCK] TO: {to_email}")
            print(f"  SUBJECT: {subject}")
            print(f"  BODY: {body}")
            print("*"*60 + "\n")
            return {'status': 'success', 'timestamp': datetime.now().isoformat()}

        print(f"[Email Debug] Sending real email to {to_email} via {self.smtp_server}...")

        try:
            msg = MIMEMultipart()
            msg['From'] = self.from_email
            msg['To'] = to_email
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'plain'))

            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.smtp_user, self.smtp_pass)
            server.send_message(msg)
            server.quit()

            return {'status': 'success', 'timestamp': datetime.now().isoformat()}
        except Exception as e:
            print(f"[Email Error] {e}")
            return {'status': 'error', 'message': str(e)}

    def send_2fa_code(self, to_email, code):
        subject = "ESSIVI - Votre code de vérification"
        body = f"Bonjour,\n\nVotre code de vérification ESSIVI est : {code}\n\nCe code est valide pendant 5 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet email."
        return self.send_email(to_email, subject, body)
