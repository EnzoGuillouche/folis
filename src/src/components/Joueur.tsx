export class Joueur {
    nom: string;
    role: string;
    dispo: boolean;

    constructor(nom: string, role: string, dispo: boolean) {
        this.nom = nom;
        this.role = role;
        this.dispo = dispo;
    }
}