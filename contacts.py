#Partie1
#/Pour la mermorisation des contacts,on va utiliser un dictionnaire,lequel contiendra les contacts sous forme de paires clé-valeur./#
contacts = {}  # Dictionnaire pour stocker les contacts


#Afficher le menu principal
def afficher_menu():
    print("Menu principal :")
    print("1. Ajouter un contact")
    print("2. Afficher les contacts")
    print("3. Rechercher un contact")
    print("4. Supprimer un contact")
    print("5. Quitter")

    #Boucle principale du programme
def main():
    contacts = {}  # Dictionnaire pour stocker les contacts

    while True: #Pour creer une boucle infinie jusqu'à ce que l'utilisateur choisisse de quitter
        afficher_menu()
        choix = input("Veuillez choisir une option (1-5) : ")

        if choix == "1":
            ajouter_contact(contacts)
        elif choix == "2":
            afficher_contacts(contacts)
        elif choix == "3":
            rechercher_contact(contacts)
        elif choix == "4":
            supprimer_contact(contacts)
        elif choix == "5":
            print("Au revoir !")
            break #Pour sortir de la boucle et terminer le programme
        else:
            print("Option invalide. Veuillez réessayer.")


            #Partie2
#Fonction pour ajouter un contact
def ajouter_contact(contacts):
    nom = input("Entrez le nom du contact : ")
    numero = input("Entrez le numéro de téléphone du contact : ")
    email = input("Entrez l'adresse e-mail du contact : ")
    if nom == "":
        print("Le nom du contact ne peut pas être vide.")
        return contacts
    else:
        new_contact = (nom, numero, email)
        return contacts.append(new_contact)
    print(f"Contact ajouté : {nom}, {numero}, {email}")
    return contacts
   