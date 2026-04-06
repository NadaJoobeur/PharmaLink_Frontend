import { Permission } from './assistant.model';

export interface AssistantFormValue {
  nom:         string;
  prenom:      string;
  email:       string;
  phone:       string;
  permissions: Permission[];
  isActive:    boolean;
}
