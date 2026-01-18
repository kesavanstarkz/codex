from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict
from app.utils.auth import get_current_user

router = APIRouter()

# Online pharmacy platforms
ONLINE_PHARMACIES = {
    "medplus": {
        "name": "MedPlus",
        "url": "https://www.medplusmart.com",
        "search_url": "https://www.medplusmart.com/search?q={medicine_name}"
    },
    "pharmeasy": {
        "name": "PharmEasy",
        "url": "https://pharmeasy.in",
        "search_url": "https://pharmeasy.in/search/all?name={medicine_name}"
    },
    "1mg": {
        "name": "1mg",
        "url": "https://www.1mg.com",
        "search_url": "https://www.1mg.com/search/all?name={medicine_name}"
    }
}

@router.get("/online")
async def get_online_pharmacies():
    """Get list of online pharmacy platforms"""
    return {
        "pharmacies": list(ONLINE_PHARMACIES.values())
    }

@router.get("/online/{pharmacy_name}/search")
async def search_medicine_online(
    pharmacy_name: str,
    medicine_name: str,
    current_user_id: str = Depends(get_current_user)
):
    """Get search URL for medicine in online pharmacy"""
    pharmacy = ONLINE_PHARMACIES.get(pharmacy_name.lower())
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    
    search_url = pharmacy["search_url"].format(medicine_name=medicine_name.replace(" ", "+"))
    
    return {
        "pharmacy": pharmacy["name"],
        "search_url": search_url,
        "medicine_name": medicine_name
    }

@router.get("/nearby")
async def get_nearby_pharmacies(
    latitude: float,
    longitude: float,
    radius: int = 5000,  # meters
    current_user_id: str = Depends(get_current_user)
):
    """Get nearby pharmacies using Google Maps API"""
    # This would integrate with Google Maps Places API
    # For now, return mock data
    
    # TODO: Integrate with Google Maps Places API
    # import googlemaps
    # gmaps = googlemaps.Client(key=GOOGLE_MAPS_API_KEY)
    # places = gmaps.places_nearby(
    #     location=(latitude, longitude),
    #     radius=radius,
    #     type='pharmacy'
    # )
    
    return {
        "pharmacies": [
            {
                "name": "Sample Pharmacy",
                "address": "123 Main St",
                "latitude": latitude + 0.01,
                "longitude": longitude + 0.01,
                "distance": "0.5 km",
                "phone": "+1234567890"
            }
        ],
        "message": "Integrate Google Maps Places API for real data"
    }
