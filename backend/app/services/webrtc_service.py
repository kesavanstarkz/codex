"""
WebRTC Service - Handles STUN/TURN configuration and peer connection utilities
"""
import os
from typing import List, Dict

class WebRTCService:
    """Service for WebRTC configuration and utilities"""
    
    # Default STUN servers (free, public servers)
    DEFAULT_STUN_SERVERS = [
        {"urls": "stun:stun.l.google.com:19302"},
        {"urls": "stun:stun1.l.google.com:19302"},
        {"urls": "stun:stun2.l.google.com:19302"},
    ]
    
    @staticmethod
    def get_ice_servers() -> List[Dict]:
        """
        Get ICE servers configuration (STUN/TURN).
        
        In production, use a TURN server for clients behind NAT/firewalls.
        For development, STUN servers are usually sufficient on the same network.
        
        To use a TURN server, set these environment variables:
        - TURN_SERVER_URL: e.g., "turn:your-turn-server.com:3478"
        - TURN_USERNAME: TURN server username
        - TURN_CREDENTIAL: TURN server password/credential
        """
        ice_servers = WebRTCService.DEFAULT_STUN_SERVERS.copy()
        
        # Add TURN server if configured
        turn_url = os.getenv("TURN_SERVER_URL")
        turn_username = os.getenv("TURN_USERNAME")
        turn_credential = os.getenv("TURN_CREDENTIAL")
        
        if turn_url and turn_username and turn_credential:
            ice_servers.append({
                "urls": turn_url,
                "username": turn_username,
                "credential": turn_credential
            })
            print(f"✅ TURN server configured: {turn_url}")
        else:
            print("⚠️  TURN server not configured. Using STUN only (may not work for all networks)")
        
        return ice_servers
    
    @staticmethod
    def get_rtc_configuration() -> Dict:
        """
        Get RTCConfiguration object for RTCPeerConnection.
        
        Returns:
            Dict with iceServers and other configuration options
        """
        return {
            "iceServers": WebRTCService.get_ice_servers(),
            "iceCandidatePoolSize": 10,
        }
    
    @staticmethod
    def generate_room_id(consultation_id: str) -> str:
        """
        Generate a unique room ID for WebRTC signaling.
        Uses consultation ID as the room identifier.
        """
        return f"consultation_{consultation_id}"
    
    @staticmethod
    def validate_offer(offer: Dict) -> bool:
        """Validate WebRTC offer structure"""
        required_fields = ["type", "sdp"]
        return all(field in offer for field in required_fields) and offer.get("type") == "offer"
    
    @staticmethod
    def validate_answer(answer: Dict) -> bool:
        """Validate WebRTC answer structure"""
        required_fields = ["type", "sdp"]
        return all(field in answer for field in required_fields) and answer.get("type") == "answer"
    
    @staticmethod
    def validate_ice_candidate(candidate: Dict) -> bool:
        """Validate ICE candidate structure"""
        return "candidate" in candidate and "sdpMLineIndex" in candidate
