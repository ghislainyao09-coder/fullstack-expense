from rest_framework.test import APITestCase


class SoldeTests(APITestCase):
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
