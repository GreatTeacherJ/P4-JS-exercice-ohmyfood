import Link from "next/link";

/**
 * Custom 404 page shown when notFound() is triggered
 * or when a route doesn't match any existing page.
 *
 * @returns {JSX.Element} The rendered 404 page.
 */
export default function NotFound() {
  return (
    <div className="mainWrapper">
      <div className="contentWrapper">
        <h1>Restaurant introuvable</h1>
        <p>Ce restaurant n'existe pas ou a été supprimé.</p>
        <Link href="/">Retour à l'accueil</Link>
      </div>
    </div>
  );
}