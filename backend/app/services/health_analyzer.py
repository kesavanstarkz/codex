from typing import Dict, Optional
from datetime import datetime, timedelta
from app.models.health import HealthAlert

class HealthAnalyzer:
    # Normal ranges
    NORMAL_HEART_RATE = {"min": 60, "max": 100}
    NORMAL_BLOOD_PRESSURE = {"systolic": {"min": 90, "max": 120}, "diastolic": {"min": 60, "max": 80}}
    NORMAL_OXYGEN = {"min": 95, "max": 100}
    NORMAL_TEMPERATURE = {"min": 97.0, "max": 99.5}  # Fahrenheit
    
    @staticmethod
    def analyze_heart_rate(heart_rate: float) -> Dict:
        """Analyze heart rate and return alert if abnormal"""
        if heart_rate < HealthAnalyzer.NORMAL_HEART_RATE["min"]:
            return {
                "isAbnormal": True,
                "severity": "critical" if heart_rate < 50 else "warning",
                "alert": HealthAlert(
                    userId="",  # Will be set by caller
                    type="heart_rate",
                    severity="critical" if heart_rate < 50 else "warning",
                    message=f"Heart rate is critically low: {heart_rate} bpm. Normal range: {HealthAnalyzer.NORMAL_HEART_RATE['min']}-{HealthAnalyzer.NORMAL_HEART_RATE['max']} bpm",
                    timestamp=datetime.utcnow()
                )
            }
        elif heart_rate > HealthAnalyzer.NORMAL_HEART_RATE["max"]:
            return {
                "isAbnormal": True,
                "severity": "critical" if heart_rate > 150 else "warning",
                "alert": HealthAlert(
                    userId="",
                    type="heart_rate",
                    severity="critical" if heart_rate > 150 else "warning",
                    message=f"Heart rate is elevated: {heart_rate} bpm. Normal range: {HealthAnalyzer.NORMAL_HEART_RATE['min']}-{HealthAnalyzer.NORMAL_HEART_RATE['max']} bpm",
                    timestamp=datetime.utcnow()
                )
            }
        return {"isAbnormal": False, "severity": "normal", "alert": None}
    
    @staticmethod
    def analyze_blood_pressure(blood_pressure: Dict) -> Dict:
        """Analyze blood pressure and return alert if abnormal"""
        systolic = blood_pressure.get("systolic", 0)
        diastolic = blood_pressure.get("diastolic", 0)
        
        is_abnormal = False
        severity = "normal"
        message = ""
        
        if systolic < HealthAnalyzer.NORMAL_BLOOD_PRESSURE["systolic"]["min"]:
            is_abnormal = True
            severity = "critical" if systolic < 80 else "warning"
            message = f"Low blood pressure detected: {systolic}/{diastolic} mmHg"
        elif systolic > HealthAnalyzer.NORMAL_BLOOD_PRESSURE["systolic"]["max"]:
            is_abnormal = True
            severity = "critical" if systolic > 180 else "warning"
            message = f"High blood pressure detected: {systolic}/{diastolic} mmHg"
        elif diastolic < HealthAnalyzer.NORMAL_BLOOD_PRESSURE["diastolic"]["min"]:
            is_abnormal = True
            severity = "warning"
            message = f"Low diastolic pressure: {systolic}/{diastolic} mmHg"
        elif diastolic > HealthAnalyzer.NORMAL_BLOOD_PRESSURE["diastolic"]["max"]:
            is_abnormal = True
            severity = "critical" if diastolic > 120 else "warning"
            message = f"High diastolic pressure: {systolic}/{diastolic} mmHg"
        
        if is_abnormal:
            return {
                "isAbnormal": True,
                "severity": severity,
                "alert": HealthAlert(
                    userId="",
                    type="blood_pressure",
                    severity=severity,
                    message=message,
                    timestamp=datetime.utcnow()
                )
            }
        
        return {"isAbnormal": False, "severity": "normal", "alert": None}
    
    @staticmethod
    def analyze_oxygen_level(oxygen: float) -> Dict:
        """Analyze oxygen level and return alert if abnormal"""
        if oxygen < HealthAnalyzer.NORMAL_OXYGEN["min"]:
            return {
                "isAbnormal": True,
                "severity": "critical" if oxygen < 90 else "warning",
                "alert": HealthAlert(
                    userId="",
                    type="oxygen",
                    severity="critical" if oxygen < 90 else "warning",
                    message=f"Low oxygen saturation: {oxygen}%. Normal range: {HealthAnalyzer.NORMAL_OXYGEN['min']}-{HealthAnalyzer.NORMAL_OXYGEN['max']}%",
                    timestamp=datetime.utcnow()
                )
            }
        return {"isAbnormal": False, "severity": "normal", "alert": None}
    
    @staticmethod
    def analyze_temperature(temperature: float) -> Dict:
        """Analyze body temperature and return alert if abnormal"""
        if temperature < HealthAnalyzer.NORMAL_TEMPERATURE["min"]:
            return {
                "isAbnormal": True,
                "severity": "warning",
                "alert": HealthAlert(
                    userId="",
                    type="temperature",
                    severity="warning",
                    message=f"Low body temperature: {temperature}°F",
                    timestamp=datetime.utcnow()
                )
            }
        elif temperature > HealthAnalyzer.NORMAL_TEMPERATURE["max"]:
            return {
                "isAbnormal": True,
                "severity": "critical" if temperature > 100.4 else "warning",
                "alert": HealthAlert(
                    userId="",
                    type="temperature",
                    severity="critical" if temperature > 100.4 else "warning",
                    message=f"Elevated body temperature: {temperature}°F. Possible fever.",
                    timestamp=datetime.utcnow()
                )
            }
        return {"isAbnormal": False, "severity": "normal", "alert": None}
    
    @staticmethod
    def analyze_health_data(health_data: Dict) -> Dict:
        """Comprehensive health data analysis"""
        alerts = []
        is_abnormal = False
        max_severity = "normal"
        
        if health_data.get("heartRate"):
            result = HealthAnalyzer.analyze_heart_rate(health_data["heartRate"])
            if result["isAbnormal"]:
                is_abnormal = True
                alerts.append(result["alert"])
                if result["severity"] == "critical":
                    max_severity = "critical"
                elif result["severity"] == "warning" and max_severity != "critical":
                    max_severity = "warning"
        
        if health_data.get("bloodPressure"):
            result = HealthAnalyzer.analyze_blood_pressure(health_data["bloodPressure"])
            if result["isAbnormal"]:
                is_abnormal = True
                alerts.append(result["alert"])
                if result["severity"] == "critical":
                    max_severity = "critical"
                elif result["severity"] == "warning" and max_severity != "critical":
                    max_severity = "warning"
        
        if health_data.get("oxygenLevel"):
            result = HealthAnalyzer.analyze_oxygen_level(health_data["oxygenLevel"])
            if result["isAbnormal"]:
                is_abnormal = True
                alerts.append(result["alert"])
                if result["severity"] == "critical":
                    max_severity = "critical"
                elif result["severity"] == "warning" and max_severity != "critical":
                    max_severity = "warning"
        
        if health_data.get("temperature"):
            result = HealthAnalyzer.analyze_temperature(health_data["temperature"])
            if result["isAbnormal"]:
                is_abnormal = True
                alerts.append(result["alert"])
                if result["severity"] == "critical":
                    max_severity = "critical"
                elif result["severity"] == "warning" and max_severity != "critical":
                    max_severity = "warning"
        
        return {
            "isAbnormal": is_abnormal,
            "severity": max_severity,
            "alerts": alerts
        }
