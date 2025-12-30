<?php
// send_eval.php

// Vérifier si la requête est de type POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Récupérer et nettoyer les données du formulaire
    $nom = htmlspecialchars(trim($_POST['nom']));
    $email = htmlspecialchars(trim($_POST['email']));
    $telephone = htmlspecialchars(trim($_POST['telephone']));
    $ville = htmlspecialchars(trim($_POST['ville']));
    $marque = htmlspecialchars(trim($_POST['marque']));
    $modele = htmlspecialchars(trim($_POST['modele']));
    $kilometres = htmlspecialchars(trim($_POST['kilometres']));
    $annee = htmlspecialchars(trim($_POST['annee']));
    $etat = htmlspecialchars(trim($_POST['etat']));

    // Validation basique
    if (empty($nom) || empty($email) || empty($telephone) || empty($ville) || empty($marque) || empty($modele) || empty($kilometres) || empty($annee) || empty($etat)) {
        die("Tous les champs sont requis.");
    }

    // Valider l'email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        die("Adresse email invalide.");
    }

    // Destinataire de l'email (remplacez par votre adresse email réelle)
    $to = "votre-email@exemple.com"; // Remplacez par l'adresse où vous voulez recevoir les emails

    // Sujet de l'email
    $subject = "Nouvelle demande d'évaluation de véhicule";

    // Corps de l'email
    $message = "
    <html>
    <head>
        <title>Nouvelle demande d'évaluation</title>
    </head>
    <body>
        <h2>Détails de la demande d'évaluation</h2>
        <p><strong>Nom :</strong> $nom</p>
        <p><strong>Email :</strong> $email</p>
        <p><strong>Téléphone :</strong> $telephone</p>
        <p><strong>Ville :</strong> $ville</p>
        <p><strong>Marque :</strong> $marque</p>
        <p><strong>Modèle :</strong> $modele</p>
        <p><strong>Kilomètres :</strong> $kilometres</p>
        <p><strong>Année :</strong> $annee</p>
        <p><strong>État :</strong> $etat</p>
    </body>
    </html>
    ";

    // En-têtes pour un email HTML
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: $email" . "\r\n"; // Utilise l'email de l'utilisateur comme expéditeur

    // Envoyer l'email
    if (mail($to, $subject, $message, $headers)) {
        // Redirection ou message de succès
        header("Location: merci.php"); // Créez une page merci.php pour confirmer l'envoi
        exit();
    } else {
        echo "Erreur lors de l'envoi de l'email. Veuillez réessayer.";
    }
} else {
    // Si ce n'est pas une requête POST, rediriger ou afficher une erreur
    header("Location: index.php"); // Ou la page du formulaire
    exit();
}
?>
