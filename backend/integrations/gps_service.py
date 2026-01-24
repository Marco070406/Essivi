# integrations/gps_service.py
from datetime import datetime
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from math import radians, cos, sin, asin, sqrt

def get_db():
    return psycopg2.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        database=os.getenv('DB_NAME', 'essivi_db'),
        user=os.getenv('DB_USER', 'essivi_user'),
        password=os.getenv('DB_PASSWORD', 'essivi_password')
    )

class GPSService:
    """Service for GPS location tracking"""
    
    def save_gps_location(self, agent_id, latitude, longitude, accuracy=None, speed=None):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute(
                "INSERT INTO gps_logs (agent_id, latitude, longitude, accuracy, speed) VALUES (%s,%s,%s,%s,%s) RETURNING id, created_at",
                (agent_id, latitude, longitude, accuracy, speed)
            )
            result = cur.fetchone()
            conn.commit()
            return result['id'], result['created_at']
        finally:
            cur.close()
            conn.close()

    def get_agent_live_route(self, agent_id, minutes=60):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute(
                "SELECT latitude, longitude, created_at FROM gps_logs WHERE agent_id=%s AND created_at >= NOW() - INTERVAL '%s minutes' ORDER BY created_at ASC",
                (agent_id, str(minutes))
            )
            return cur.fetchall()
        finally:
            cur.close()
            conn.close()

    def get_active_agents_map(self):
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cur.execute(
                """SELECT DISTINCT ON (g.agent_id) 
                          g.agent_id, g.latitude, g.longitude, a.name, a.role, a.status
                   FROM gps_logs g
                   JOIN agents a ON a.id = g.agent_id
                   WHERE g.created_at >= NOW() - INTERVAL '30 minutes'
                   ORDER BY g.agent_id, g.created_at DESC"""
            )
            return cur.fetchall()
        finally:
            cur.close()
            conn.close()

    def validate_delivery_location(self, agent_lat, agent_lon, client_lat, client_lon, max_distance_m=50):
        """Return True if agent is within max_distance_m meters"""
        distance = self.haversine_distance(agent_lon, agent_lat, client_lon, client_lat)
        return distance <= max_distance_m, distance

    @staticmethod
    def haversine_distance(lon1, lat1, lon2, lat2):
        """Distance in meters"""
        lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        a = sin(dlat/2)**2 + cos(lat1)*cos(lat2)*sin(dlon/2)**2
        c = 2*asin(sqrt(a))
        r = 6371000
        return c * r

    def optimize_route(self, agent_id, locations):
        """Stub: return same locations (can integrate routing engine later)"""
        return locations
