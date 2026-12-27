import pytest

from ai_tutor.diagnostic import (
    diagnose_deflection_direction,
    diagnose_reaction,
    diagnose_sign,
    diagnose_unit,
    diagnose_v_m_confusion,
)


def test_d01_reaction_error():
    result = diagnose_reaction(4.0, 5.0, 1e-6)
    assert result is not None and result.rule_id == "D01"


def test_d02_v_m_confusion():
    result = diagnose_v_m_confusion("V", "N.m", "M", "N.m")
    assert result is not None and result.rule_id == "D02"


def test_d03_unit_error():
    result = diagnose_unit("kN", "N")
    assert result is not None and result.rule_id == "D03"


def test_d04_sign_error():
    result = diagnose_sign(-12.0, 12.0, 1e-6)
    assert result is not None and result.rule_id == "D04"


def test_d05_deflection_direction_error():
    result = diagnose_deflection_direction("up", "down")
    assert result is not None and result.rule_id == "D05"


def test_no_diagnosis_without_reference():
    assert diagnose_reaction(4.0, None, 1e-6) is None
    assert diagnose_sign(-12.0, 10.0, 1e-6) is None
    assert diagnose_deflection_direction("unknown", "down") is None
