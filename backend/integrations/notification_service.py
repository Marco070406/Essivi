# integrations/notification_service.py
import os
import psycopg2
from psycopg2.extras import RealDictCursor
from datetime import datetime

def get_db():
    return psycopg2.connect(
        host=os.getenv('DB_HOST','localhost'),
        database=os.getenv('DB_NAME','essivi_db'),
        user=os.getenv('DB_USER','essivi_user'),
        password=os.getenv('DB_PASSWORD','essivi_password')
    )

class NotificationService:

    def get_unread_notifications(self, user_id, user_type):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute("SELECT * FROM notifications WHERE user_id=%s AND user_type=%s AND read=FALSE ORDER BY created_at DESC", (user_id,user_type))
            return cur.fetchall()
        finally:
            cur.close()
            conn.close()

    def mark_as_read(self, notification_id):
        conn = get_db()
        cur = conn.cursor()
        try:
            cur.execute("UPDATE notifications SET read=TRUE, read_at=NOW() WHERE id=%s", (notification_id,))
            conn.commit()
        finally:
            cur.close()
            conn.close()

    def notify_delivery_completed(self, delivery_id, client_id, agent_name, amount):
        conn = get_db()
        cur = conn.cursor()
        try:
            cur.execute(
                "INSERT INTO notifications (user_id,user_type,title,message,created_at) VALUES (%s,%s,%s,%s,NOW()) RETURNING id",
                (client_id,'client','Livraison effectuée',f'Votre livraison {delivery_id} a été effectuée par {agent_name}. Montant: {amount} FCFA')
            )
            notif_id = cur.fetchone()[0]
            conn.commit()
            return notif_id
        finally:
            cur.close()
            conn.close()
