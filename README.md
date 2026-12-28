# Mes dépenses

Application web de suivi des revenus et des dépenses (en FCFA).

**Démo en ligne : https://fullstack-expense-henna.vercel.app**

<img width="662" height="445" alt="demo dépense" src="https://github.com/user-attachments/assets/22260d3a-9f15-4db8-af67-f162d21e5d85" />

> Hébergement gratuit : après une période sans visite, la première connexion peut prendre environ une minute.

## Fonctionnalités

- Inscription, connexion et déconnexion
- Chaque utilisateur ne voit que ses propres transactions
- Ajout et suppression de revenus et de dépenses
- Solde, total des revenus, total des dépenses et ratio dépenses/revenus
- Une dépense ne peut pas dépasser le solde disponible

## Technologies

| Partie | Outils |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS, daisyUI, Axios |
| Backend | Django, Django REST Framework (authentification par jeton) |
| Base de données | PostgreSQL (Neon) en ligne, SQLite en local |
| Hébergement | Vercel (frontend), Render (backend) |

## Installation en local

Prérequis : Python 3.13, Node.js et Git. Les commandes sont pour Windows (PowerShell).

```powershell
git clone https://github.com/ghislainyao09-coder/fullstack-expense.git
cd fullstack-expense
```

### Backend

```powershell
cd backend\backend
python -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

Dans un second terminal, depuis la racine du projet :

```powershell
cd frontend
npm install
Set-Content .env "NEXT_PUBLIC_API_URL=http://127.0.0.1:8000"
npm run dev
```

Ouvrez ensuite http://localhost:3000.

## API

Toutes les routes commencent par `/api/`. Les routes des transactions demandent l'en-tête `Authorization: Token <jeton>`.

| Méthode | Route | Rôle |
|---|---|---|
| POST | `auth/register/` | Créer un compte |
| POST | `auth/login/` | Se connecter |
| POST | `auth/logout/` | Se déconnecter |
| GET, POST | `transactions/` | Lister ou ajouter des transactions |
| GET, PUT, PATCH, DELETE | `transactions/<id>/` | Consulter, modifier ou supprimer |

## Tests

```powershell
cd backend\backend
python manage.py test api
```

Les tests couvrent les règles du solde, les comptes et la séparation des données entre utilisateurs.

## Auteur

[ghislainyao09-coder](https://github.com/ghislainyao09-coder)
