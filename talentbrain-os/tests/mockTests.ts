
export const TEST_FILES = {
  'test_auth.py': `
import unittest
from backend.services.auth_service import verify_token

class TestAuth(unittest.TestCase):
    def test_valid_token(self):
        token = "valid_jwt_token_123"
        user = verify_token(token)
        self.assertIsNotNone(user)
        self.assertEqual(user.role, 'admin')

    def test_expired_token(self):
        token = "expired_token_456"
        with self.assertRaises(AuthError):
            verify_token(token)
`,
  'test_ranking_algo.py': `
import pytest
from backend.services.resume_ranking_service import rank_candidates

def test_ranking_sort_order():
    candidates = [
        {'id': 1, 'score': 85},
        {'id': 2, 'score': 92},
        {'id': 3, 'score': 78}
    ]
    ranked = rank_candidates(candidates)
    assert ranked[0]['id'] == 2
    assert ranked[1]['id'] == 1
    assert ranked[2]['id'] == 3

def test_empty_pool():
    ranked = rank_candidates([])
    assert ranked == []
`,
  'test_ml_inference.py': `
import unittest
from backend.ml_models.registry import load_model

class TestML(unittest.TestCase):
    def test_model_loading(self):
        model = load_model('stress_model.pkl')
        self.assertTrue(model.is_loaded)
        
    def test_inference_shape(self):
        model = load_model('stress_model.pkl')
        prediction = model.predict("High workload environment")
        self.assertIn('risk_score', prediction)
`,
  'test_db_migrations.py': `
def test_migration_integrity(db_session):
    # Ensure all tables exist
    tables = db_session.execute("SELECT table_name FROM information_schema.tables")
    assert 'users' in tables
    assert 'candidates' in tables
    assert 'interviews' in tables
`
};
