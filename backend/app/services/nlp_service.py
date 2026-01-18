import re
from typing import List, Dict, Optional
from app.models.prescription import MedicineDetail

class NLPService:
    # Common medicine name patterns
    MEDICINE_PATTERNS = [
        r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:tablet|tab|capsule|cap|syrup|injection|inj|drops|cream|ointment)\b',
        r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+\d+mg\b',
        r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+\d+\s*(?:mg|ml|g)\b',
    ]
    
    # Dosage patterns
    DOSAGE_PATTERNS = [
        r'(\d+\s*(?:mg|ml|g|mcg|units?))',
        r'(\d+\s*(?:tablet|tab|capsule|cap|ml|drops?))',
    ]
    
    # Frequency patterns
    FREQUENCY_PATTERNS = [
        r'(?:once|one|1x?)\s*(?:daily|a\s*day|per\s*day)',
        r'(?:twice|two|2x?)\s*(?:daily|a\s*day|per\s*day)',
        r'(?:thrice|three|3x?)\s*(?:daily|a\s*day|per\s*day)',
        r'(\d+)\s*(?:times?|x)\s*(?:daily|a\s*day|per\s*day)',
        r'(?:before|after)\s*(?:meals?|food|breakfast|lunch|dinner)',
        r'(?:every\s*)?(\d+)\s*(?:hours?|hrs?)',
    ]
    
    # Duration patterns
    DURATION_PATTERNS = [
        r'(\d+)\s*(?:days?|day)',
        r'(\d+)\s*(?:weeks?|week|wks?)',
        r'(\d+)\s*(?:months?|month|mons?)',
        r'for\s*(\d+)\s*(?:days?|weeks?|months?)',
    ]
    
    @staticmethod
    def extract_medicine_name(text: str) -> Optional[str]:
        """Extract medicine name from text"""
        for pattern in NLPService.MEDICINE_PATTERNS:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1).strip()
        
        # Fallback: look for capitalized words
        words = text.split()
        capitalized = [w for w in words if w[0].isupper() and len(w) > 2]
        if capitalized:
            return ' '.join(capitalized[:2])
        
        return None
    
    @staticmethod
    def extract_dosage(text: str) -> str:
        """Extract dosage information"""
        for pattern in NLPService.DOSAGE_PATTERNS:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1).strip()
        return "As prescribed"
    
    @staticmethod
    def extract_frequency(text: str) -> str:
        """Extract frequency information"""
        text_lower = text.lower()
        
        if re.search(r'once|one|1x?\s*(?:daily|a\s*day)', text_lower):
            return "Once daily"
        elif re.search(r'twice|two|2x?\s*(?:daily|a\s*day)', text_lower):
            return "Twice daily"
        elif re.search(r'thrice|three|3x?\s*(?:daily|a\s*day)', text_lower):
            return "Thrice daily"
        elif re.search(r'before\s*(?:meals?|food)', text_lower):
            return "Before meals"
        elif re.search(r'after\s*(?:meals?|food)', text_lower):
            return "After meals"
        elif re.search(r'every\s*(\d+)\s*(?:hours?|hrs?)', text_lower):
            match = re.search(r'every\s*(\d+)\s*(?:hours?|hrs?)', text_lower)
            return f"Every {match.group(1)} hours"
        
        return "As prescribed"
    
    @staticmethod
    def extract_duration(text: str) -> str:
        """Extract duration information"""
        for pattern in NLPService.DURATION_PATTERNS:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                duration = match.group(1)
                if 'week' in pattern or 'wk' in pattern:
                    return f"{duration} weeks"
                elif 'month' in pattern or 'mon' in pattern:
                    return f"{duration} months"
                else:
                    return f"{duration} days"
        return "As prescribed"
    
    @staticmethod
    def parse_prescription(text: str) -> List[MedicineDetail]:
        """Parse prescription text and extract medicine details"""
        medicines = []
        
        # Split text into lines
        lines = text.split('\n')
        
        current_medicine = None
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Try to extract medicine name
            medicine_name = NLPService.extract_medicine_name(line)
            
            if medicine_name:
                # Save previous medicine if exists
                if current_medicine:
                    medicines.append(current_medicine)
                
                # Start new medicine
                current_medicine = MedicineDetail(
                    name=medicine_name,
                    dosage=NLPService.extract_dosage(line),
                    frequency=NLPService.extract_frequency(line),
                    duration=NLPService.extract_duration(line),
                    instructions=line
                )
            elif current_medicine:
                # Update current medicine with additional info
                if not current_medicine.dosage or current_medicine.dosage == "As prescribed":
                    current_medicine.dosage = NLPService.extract_dosage(line)
                if not current_medicine.frequency or current_medicine.frequency == "As prescribed":
                    current_medicine.frequency = NLPService.extract_frequency(line)
                if not current_medicine.duration or current_medicine.duration == "As prescribed":
                    current_medicine.duration = NLPService.extract_duration(line)
        
        # Add last medicine
        if current_medicine:
            medicines.append(current_medicine)
        
        # If no medicines found, try to extract from whole text
        if not medicines:
            medicine_name = NLPService.extract_medicine_name(text)
            if medicine_name:
                medicines.append(MedicineDetail(
                    name=medicine_name,
                    dosage=NLPService.extract_dosage(text),
                    frequency=NLPService.extract_frequency(text),
                    duration=NLPService.extract_duration(text),
                    instructions=text[:200]  # First 200 chars
                ))
        
        return medicines
