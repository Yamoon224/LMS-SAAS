"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchMyInvoices, fetchPurchases } from "../api/purchases.api";

export function usePurchases() {
  return useQuery({ queryKey: ["my-purchases"], queryFn: fetchPurchases });
}

/** Factures de vente de l'apprenant ; une erreur ne doit pas masquer la liste des achats, d'où un hook séparé. */
export function useMyInvoices() {
  return useQuery({ queryKey: ["my-invoices"], queryFn: fetchMyInvoices });
}
