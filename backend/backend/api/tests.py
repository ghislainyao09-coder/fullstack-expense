from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class SoldeTests(APITestCase):
    def setUp(self):
        self.client.force_authenticate(User.objects.create_user("ana"))

    def ajouter(self, montant):
        return self.client.post("/api/transactions/", {"text": "t", "amount": montant})

    def test_depense_sans_argent_refusee(self):
        self.assertEqual(self.ajouter(-1).status_code, 400)

    def test_depense_limitee_au_solde(self):
        self.ajouter(1000)
        self.assertEqual(self.ajouter(-1001).status_code, 400)
        self.assertEqual(self.ajouter(-1000).status_code, 201)

    def test_zero_refuse(self):
        self.assertEqual(self.ajouter(0).status_code, 400)

    def test_suppression_revenu_deja_depense(self):
        revenu = self.ajouter(1000).data["id"]
        depense = self.ajouter(-500).data["id"]
        url = "/api/transactions/{}/"
        self.assertEqual(self.client.delete(url.format(revenu)).status_code, 400)
        self.assertEqual(self.client.delete(url.format(depense)).status_code, 204)
        self.assertEqual(self.client.delete(url.format(revenu)).status_code, 204)

    def test_modification(self):
        self.ajouter(1000)
        depense = self.ajouter(-500).data["id"]
        url = f"/api/transactions/{depense}/"
        self.assertEqual(self.client.patch(url, {"amount": -1001}).status_code, 400)
        self.assertEqual(self.client.patch(url, {"amount": -1000}).status_code, 200)


class ComptesTests(APITestCase):
    def inscrire(self, nom):
        r = self.client.post("/api/auth/register/", {"username": nom, "password": "Motdepasse-solide-42"})
        self.assertEqual(r.status_code, 201)
        return {"HTTP_AUTHORIZATION": "Token " + r.data["token"]}

    def test_sans_connexion_refuse(self):
        self.assertEqual(self.client.get("/api/transactions/").status_code, 401)

    def test_chacun_ses_transactions_et_son_solde(self):
        a, b = self.inscrire("ana"), self.inscrire("bob")
        t = self.client.post("/api/transactions/", {"text": "t", "amount": 1000}, **a)
        self.assertEqual(t.status_code, 201)
        self.assertEqual(self.client.get("/api/transactions/", **b).data, [])
        url = f"/api/transactions/{t.data['id']}/"
        self.assertEqual(self.client.delete(url, **b).status_code, 404)
        r = self.client.post("/api/transactions/", {"text": "t", "amount": -1}, **b)
        self.assertEqual(r.status_code, 400)

    def test_mot_de_passe_faible_connexion_et_deconnexion(self):
        r = self.client.post("/api/auth/register/", {"username": "x", "password": "123"})
        self.assertEqual(r.status_code, 400)
        h = self.inscrire("ana")
        r = self.client.post("/api/auth/login/", {"username": "ana", "password": "Motdepasse-solide-42"})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.post("/api/auth/logout/", **h).status_code, 204)
        self.assertEqual(self.client.get("/api/transactions/", **h).status_code, 401)
