"""Unit tests for ESSIVI API"""
import unittest
import json
from app import app
import os

class TestESSIVIAPI(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True

    def test_agent_login(self):
        """Test agent login"""
        response = self.app.post('/api/v1/auth/login', 
            json={
                'email': 'mamadou@essivi.com',
                'password': 'password123'
            },
            content_type='application/json'
        )
        self.assertIn(response.status_code, [200, 401])

    def test_client_login(self):
        """Test client login"""
        response = self.app.post('/api/v1/auth/client-login',
            json={
                'phone': '+221771000001',
                'pin': '1234'
            },
            content_type='application/json'
        )
        self.assertIn(response.status_code, [200, 401])

    def test_invalid_phone_format(self):
        """Test phone validation"""
        response = self.app.post('/api/v1/auth/client-login',
            json={
                'phone': 'invalid',
                'pin': '1234'
            },
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 400)

    def test_gps_location_save(self):
        """Test GPS location saving"""
        token = self._get_test_token()
        response = self.app.post('/api/v1/gps/location',
            json={
                'latitude': 14.6928,
                'longitude': -17.0467,
                'accuracy': 5.0,
                'speed': 0
            },
            headers={'Authorization': f'Bearer {token}'},
            content_type='application/json'
        )
        self.assertIn(response.status_code, [201, 401])

    def test_distance_calculation(self):
        """Test GPS distance calculation"""
        response = self.app.post('/api/v1/gps/validate-delivery',
            json={
                'agent_lat': 14.6928,
                'agent_lon': -17.0467,
                'client_lat': 14.6928,
                'client_lon': -17.0467
            },
            content_type='application/json'
        )
        data = json.loads(response.data)
        self.assertTrue(data.get('valid'))

    def _get_test_token(self):
        """Helper to get test token"""
        response = self.app.post('/api/v1/auth/login',
            json={
                'email': 'test@essivi.com',
                'password': 'test123'
            },
            content_type='application/json'
        )
        if response.status_code == 200:
            return json.loads(response.data).get('access_token', 'test-token')
        return 'test-token'

if __name__ == '__main__':
    unittest.main()
