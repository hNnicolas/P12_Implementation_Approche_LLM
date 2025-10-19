"use client";

import { useState } from "react";
import styles from "./Claim.module.css";
import { updateClaimTag } from "../app/actions/updateClaimTag";

/**
 * Composant Claim :
 * - Affiche une réclamation utilisateur
 * - Permet d’auto-générer une étiquette avec un LLM
 */
export default function Claim({
  claim,
  isSelected,
  onClick,
  onTagClick,
  onTagUpdate,
}) {
  const [isLoading, setIsLoading] = useState(false); // état de chargement
  const [autoTag, setAutoTag] = useState(claim.tag || null); // tag actuel ou généré

  // Fonction d’appel à l’API LLM
  const handleAutoTag = async () => {
    setIsLoading(true);

    try {
      // 1️⃣ Appel à ton backend (FastAPI ou route API Next.js)
      const response = await fetch(`/api/claims/${claim.id}/tag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tag: claim.content }),
      });

      const data = await response.json();

      if (data.prediction) {
        setAutoTag(data.prediction);

        // 2️⃣ Mise à jour côté parent (optionnelle)
        if (onTagUpdate) onTagUpdate(claim.id, data.prediction);

        // 3️⃣ Mise à jour en base via ton action Next.js
        await updateClaimTag(claim.id, data.prediction);
      } else {
        console.error("Erreur API LLM :", data.error);
        setAutoTag("erreur");
      }
    } catch (error) {
      console.error("Erreur lors de l’appel API :", error);
      setAutoTag("erreur");
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------------------------------------
  // 🎨 Rendu du composant
  // ------------------------------------------------
  return (
    <div
      className={`${styles.container} ${isSelected ? styles.selected : ""}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
    >
      <div className={styles.content}>
        <p className={styles.text}>{claim.content}</p>

        {/* Affichage du tag si disponible */}
        {autoTag && (
          <button
            className={styles.tag}
            onClick={(e) => {
              e.stopPropagation();
              if (onTagClick) onTagClick(autoTag);
            }}
          >
            {autoTag}
          </button>
        )}

        {/* Bouton d’auto-étiquetage avec état de chargement */}
        <button onClick={handleAutoTag} disabled={isLoading}>
          {isLoading ? "Analyse en cours..." : "Auto-taguer"}
        </button>
      </div>
    </div>
  );
}
