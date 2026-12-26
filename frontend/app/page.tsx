"use client";
import { useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";
import {Wallet,TrendingDown, TrendingUp, Trash, PlusCircle,X} from "lucide-react";
import {ArrowUpCircle, ArrowDownCircle} from "lucide-react";
import { isAxiosError } from "axios";
type translation = {
  id: string;
  text: string;
  amount: number;
  created_at: string;
};

export default function Home() {
  const [translations, setTranslations] = useState<translation[]>([]);
const[text,setText]= useState<string>("");
const[amount,setAmount]= useState<number | "">("");
const [loading, setLoading] = useState(false);
const [formError, setFormError] = useState("");

const getTranslations = async () => {
  try {
   const res = await api.get<translation[]>("/transactions/")
    setTranslations(res.data);
    toast.success("Transactions chargées avec succès");

   } catch (error) {
    console.error("Erreur lors du chargement des transactions",error);
    toast.error("Erreur lors du chargement des transactions");
   }
  }

  const deleteTranslations = async (id:string) => {
  try {
    await api.delete(`transactions/${id}/`)
    getTranslations ()
    toast.success("Transactions supprimée avec succès");
   } catch (error) {
    toast.error(
      (isAxiosError(error) && error.response?.data?.detail) || "Erreur suppression transactions"
    );
   }
  }

const addTransaction = async () => {
  setFormError("");
  if (!text.trim() || amount === "" || amount === 0) {
    setFormError("Saisissez un texte et un montant différent de zéro");
    return;
  }
  // Calcul en centimes pour éviter les erreurs d'arrondi
  if (amount < 0 && Math.round((balance + amount) * 100) < 0) {
    setFormError(`Solde insuffisant : ${Math.max(balance, 0).toFixed(2)} fcfa disponibles`);
    return;
  }
  setLoading(true)
  try {
    await api.post("transactions/", { text, amount });
    getTranslations();
    setText("");
    setAmount("");
    (document.getElementById("my_modal_3") as HTMLDialogElement).close();
    toast.success("Transaction ajoutée");
  } catch (error) {
    setFormError(
      (isAxiosError(error) && error.response?.data?.amount?.[0]) || "Erreur lors de l'ajout"
    );
  } finally{setLoading(false)}
};

  useEffect(() => {
    getTranslations();
  }, []);

const amounts = translations.map((t) => Number(t.amount)) || 0;
const balance = amounts.reduce((acc, item) => acc + item, 0) || 0;
const income = amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0) || 0;
const expense = amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0;
const ratio = income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0;

const formaDate= (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
  
  return (
  <div className="w-full max-w-4xl px-4 flex flex-col gap-4">
    <div className="flex flex-col sm:flex-row justify-between gap-4 rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">

    <div className="flex flex-col gap-1">
<div className="badge badge-soft gap-1">
  <Wallet className="h-4 w-4" />
  votre solde
</div>
      <div className="stat-value">
        {balance.toFixed(2)} fcfa
      </div>
      </div>

      <div className="flex flex-col gap-1">
<div className="badge badge-soft gap-1 badge-success">
  <ArrowUpCircle className="h-4 w-4" />
 Revenus
</div>
      <div className="stat-value">
        {income.toFixed(2)} fcfa
      </div>
      </div>

      <div className="flex flex-col gap-1">
<div className="badge badge-soft gap-1 badge-error">
  <ArrowDownCircle className="h-4 w-4" />
Dépenses
</div>
      <div className="stat-value">
        {expense.toFixed(2)} fcfa
      </div>
      </div>
    </div>
    

<div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
<div className="flex justify-between items-center mb-1">


  <div className="badge badge-soft badge-warning gap-1">
<Wallet className="w-4 h-4"/>
Dépenses / Revenus
  </div>
  <div>{ratio.toFixed(0)}%</div>

</div>
<progress className="progress progress-warning w-full" value={ratio} max={100}>

</progress>
</div>

<button className="btn btn-warning" onClick={()=>{ setFormError(""); (document.getElementById('my_modal_3') as HTMLDialogElement).showModal(); }}>
  <PlusCircle className= "w-4 h-4"/>
  Ajouter une transaction
</button>


<div className="overflow-x-auto rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5">
  <table className="table">
    {/* head */}
    <thead>
      <tr>
        <th>#</th>
        <th>Description</th>
        <th>Montant</th>
        <th>Date</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody>

    {translations.map((t, index) => (
  <tr key={t.id}>
    <th>{index + 1}</th>
    <td>{t.text}</td>
    <td className="font-semibold flex items-center gap-2">
      {t.amount > 0 ? (
        <TrendingUp className="text-success w-6 h-6"/> 
      ):(
        <TrendingDown className="text-error w-6 h-6"/>
      )}
     {t.amount > 0 ? `+${t.amount}` : t.amount}
    </td>
    <td>{formaDate(t.created_at)}
    </td>
    <td>
      <button onClick={()=> deleteTranslations(t.id)}
      className="btn btn-sm btn-error btn-soft"
      title="supprimer">
        <Trash className="w-4 h-4"/>
      </button>
    </td>
  </tr>
))}
    </tbody>
  </table>
</div>

<dialog id="my_modal_3" className="modal backdrop-blur">
  <div className="modal-box border-2 border-warning/10 border-dashed">
    <form method="dialog">
     
      <button
        aria-label="Fermer"
        title="Fermer"
        className="group btn btn-sm btn-circle absolute right-3 top-3 border border-base-content/20 bg-base-200 text-base-content hover:border-error hover:bg-error hover:text-error-content"
      >
        <X className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
      </button>
    </form>
    <h3 className="font-bold text-lg">Ajouter une transaction</h3>
    <div className="flex flex-col gap-4 mt-4">

      <div className="flex flex-col gap-2">
<label className="label">Texte</label>
<input type="text"
name="text"
value={text}
onChange={(e) => setText(e.target.value)}
placeholder="Entrez le texte..."
className="input w-full"
/>
</div>

     <div className="flex flex-col gap-2">
<label className="label">Montant(négatif-dépense,positif-revenu)</label>
<input type="number"
name="amount"
value={amount}
onChange={(e) => setAmount(e.target.value === "" ? "": Number(e.target.value)
)}
placeholder="Entrez le Montant..."
className="input w-full"
/>
</div>

{formError && <div role="alert" className="alert alert-error alert-soft">{formError}</div>}

<button onClick={addTransaction} disabled={loading} className="w-full btn btn-warning">
  <PlusCircle className="w-4 h-4"/>
  Ajouter
</button>
    </div>
  </div>
</dialog>

</div>
  );
}
