# routes.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from integrations.gps_service import GPSService
from integrations.sms_service import SMSService
from integrations.notification_service import NotificationService

gps_bp = Blueprint('gps', __name__, url_prefix='/api/v1/gps')
sms_bp = Blueprint('sms', __name__, url_prefix='/api/v1/sms')
notif_bp = Blueprint('notifications', __name__, url_prefix='/api/v1/notifications')

gps_service = GPSService()
sms_service = SMSService()
notif_service = NotificationService()

# GPS endpoint example
@gps_bp.route('/location', methods=['POST'])
@jwt_required()
def save_location():
    data = request.get_json()
    user_id = get_jwt_identity()
    if not data or 'latitude' not in data or 'longitude' not in data:
        return jsonify({'error':'Latitude et longitude requises'}),400
    
    try:
        agent_id = int(user_id.split('_')[-1] if '_' in str(user_id) else user_id)
        result = gps_service.save_gps_location(
            agent_id, 
            data['latitude'], 
            data['longitude'],
            data.get('accuracy'),
            data.get('speed')
        )
        return jsonify({'id': result[0], 'timestamp': str(result[1])}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@gps_bp.route('/route/<int:agent_id>', methods=['GET'])
@jwt_required()
def get_agent_route(agent_id):
    try:
        minutes = request.args.get('minutes', 60, type=int)
        route = gps_service.get_agent_live_route(agent_id, minutes)
        return jsonify(route), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@gps_bp.route('/active-agents', methods=['GET'])
@jwt_required()
def get_active_agents():
    try:
        agents = gps_service.get_active_agents_map()
        return jsonify(agents), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# SMS endpoint example
@sms_bp.route('/send', methods=['POST'])
@jwt_required()
def send_sms():
    data = request.get_json()
    if not data or 'phone' not in data or 'message' not in data:
        return jsonify({'error':'Téléphone et message requis'}),400
    result = sms_service.send_sms(data['phone'], data['message'])
    return jsonify(result), 200 if result['status']=='success' else 400

# Notifications example
@notif_bp.route('/unread', methods=['GET'])
@jwt_required()
def get_unread():
    user_id = get_jwt_identity()
    user_type = 'client' if str(user_id).startswith('client_') else 'agent'
    uid = int(str(user_id).replace('client_', ''))
    
    notifications = notif_service.get_unread_notifications(uid, user_type)
    return jsonify(notifications), 200


@notif_bp.route('/all', methods=['GET'])
@jwt_required()
def get_all():
    user_id = get_jwt_identity()
    user_type = 'client' if str(user_id).startswith('client_') else 'agent'
    uid = int(str(user_id).replace('client_', ''))
    
    notifications = notif_service.get_all_notifications(uid, user_type)
    return jsonify(notifications), 200


@notif_bp.route('/mark-read/<int:notif_id>', methods=['POST'])
@jwt_required()
def mark_read(notif_id):
    notif_service.mark_as_read(notif_id)
    return jsonify({'status': 'success'}), 200


@notif_bp.route('/mark-all-read', methods=['POST'])
@jwt_required()
def mark_all_read():
    user_id = get_jwt_identity()
    user_type = 'client' if str(user_id).startswith('client_') else 'agent'
    uid = int(str(user_id).replace('client_', ''))
    
    notif_service.mark_all_as_read(uid, user_type)
    return jsonify({'status': 'success'}), 200


# ==================== DELIVERY VALIDATION ====================

@gps_bp.route('/validate-delivery', methods=['POST'])
def validate_delivery():
    """Validate if agent is at delivery location"""
    data = request.get_json()
    required = ['agent_lat', 'agent_lon', 'client_lat', 'client_lon']
    
    if not data or not all(k in data for k in required):
        return jsonify({'error': 'Coordonnées requises'}), 400
    
    valid, distance = gps_service.validate_delivery_location(
        data['agent_lat'],
        data['agent_lon'],
        data['client_lat'],
        data['client_lon'],
        max_distance_m=data.get('max_distance_m', 50)
    )
    
    return jsonify({
        'valid': valid,
        'distance_meters': round(distance, 2)
    }), 200
