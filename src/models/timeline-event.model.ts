export type TimelineEventStatus = 'done' | 'current';

// Type semantique permettant de colorer chaque etape independamment.
export type TimelineEventType =
  | 'cree'            // gris — point de depart neutre
  | 'confirme'        // vert — acceptation pharmacie
  | 'confirme_actif'  // bleu pulse — confirmee, patient pas encore venu
  | 'en_attente'      // ambre pulse — attend la decision pharmacie
  | 'recupere'        // teal — fin heureuse
  | 'refuse'          // rouge — refus pharmacie
  | 'annule'          // gris clair — annulation patient
  | 'expire';         // orange — delai depasse

export interface TimelineEvent {
  label:  string;
  time:   string;
  status: TimelineEventStatus;
  type:   TimelineEventType;
}