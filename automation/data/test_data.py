from dataclasses import dataclass
from typing import List


@dataclass(frozen=True)
class TestCaseSpec:
    test_id: str
    module: str
    name: str
    priority: str
    preconditions: str
    steps: str
    expected_result: str


INVALID_EMAILS: List[str] = [
    "plainaddress",
    "@missinglocal.org",
    "missingat.org",
    "user@.com",
    "user@domain",
    "user@domain..com",
    "user name@hospital.org",
    "user@hosp ital.org",
    "user@@hospital.org",
    "user@hospital.org.",
    ".user@hospital.org",
    "user.@hospital.org",
    "user<>@hospital.org",
    "user@123.123",
    "test@",
    "@",
    "12345",
    "doctor#hospital.org",
    "doctor$hospital.org",
    "doctor%hospital.org",
]

VALID_EMAILS: List[str] = [
    "doctor@hospital.org",
    "pathologist.lead@medcenter.edu",
    "oncology_team+01@clinic.org",
    "dr.sarah.lin@cancer-inst.org",
    "resident2026@university.med",
    "chief.md@hospital.co.uk",
    "lab.review@pathology.io",
    "diagnostics@healthsys.net",
    "ai.review@pathoai.org",
    "consultant99@medical.org",
]

INVALID_PASSWORDS: List[str] = [
    "short",
    "1234567",
    "lowercaseonly1",
    "UPPERCASEONLY",
    "NoDigitsHere!",
    "abc1234",
    "Password",
    "password123",
    "Ab1",
    "       ",
]

VALID_PASSWORDS: List[str] = [
    "Password123!",
    "ClinicalAi2026!",
    "PathoLab#99",
    "SecureMed88",
    "Oncology1Pass",
    "Histology2026",
    "BiopsyScan77",
    "SentinelNode1",
    "DoctorPortal9",
    "Diagnostic22!",
]

PROTECTED_ROUTES: List[str] = [
    "dashboard",
    "patients",
    "patients/101",
    "predictions/new",
    "predictions",
    "predictions/202",
    "reports",
    "reports/303",
    "profile",
    "settings",
]

UNKNOWN_ROUTES: List[str] = [
    "unknown",
    "nonexistent-page",
    "admin/secret",
    "v1/legacy",
    "patients/a/b/c",
    "reports/x/y/z",
    "404-check",
    "random-path-1",
    "random-path-2",
    "invalid_route",
]

VIEWPORTS = [
    ("mobile_sm", 360, 740),
    ("mobile_md", 375, 812),
    ("mobile_lg", 414, 896),
    ("tablet_portrait", 768, 1024),
    ("tablet_landscape", 1024, 768),
    ("laptop", 1280, 800),
    ("desktop_hd", 1366, 768),
    ("desktop_fhd", 1440, 900),
    ("desktop_qhd", 1920, 1080),
    ("small_mobile", 320, 640),
]

SERVER_URLS = [
    ("https://api.pathoai.org", "https://api.pathoai.org/api"),
    ("https://clinical-backend.onrender.com/api", "https://clinical-backend.onrender.com/api"),
    ("http://192.168.1.50:5000", "http://192.168.1.50:5000/api"),
    ("https://med-gateway.fly.dev/", "https://med-gateway.fly.dev/api"),
    ("api.pathoai.internal:5000", "http://api.pathoai.internal:5000/api"),
]
