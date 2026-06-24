import api from './axios';

// ════════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════════
export const connexion   = (data) => api.post('/auth/connexion', data);
export const inscription = (data) => api.post('/auth/inscription', data);

// ════════════════════════════════════════════════════════════
// SERVICES HOSPITALIERS
// ════════════════════════════════════════════════════════════
export const getServices   = ()         => api.get('/services');
export const createService = (data)     => api.post('/services', data);
export const updateService = (id, data) => api.patch(`/services/${id}`, data);
export const deleteService = (id)       => api.delete(`/services/${id}`);

// ════════════════════════════════════════════════════════════
// ÉQUIPES
// ════════════════════════════════════════════════════════════
export const getEquipes   = ()          => api.get('/equipes');
export const createEquipe = (data)      => api.post('/equipes', data);
export const updateEquipe = (id, data)  => api.patch(`/equipes/${id}`, data);
export const deleteEquipe = (id)        => api.delete(`/equipes/${id}`);

// ════════════════════════════════════════════════════════════
// UTILISATEURS / EMPLOYÉS
// ════════════════════════════════════════════════════════════
export const getUtilisateurs       = ()          => api.get('/utilisateurs');
export const createUtilisateur     = (data)      => api.post('/utilisateurs', data);
export const updateUtilisateur     = (id, data)  => api.patch(`/utilisateurs/${id}`, data);
export const deleteUtilisateur     = (id)        => api.delete(`/utilisateurs/${id}`);
export const activerUtilisateur    = (id)        => api.patch(`/utilisateurs/${id}/activer`);
export const desactiverUtilisateur = (id)        => api.patch(`/utilisateurs/${id}/desactiver`);

// ════════════════════════════════════════════════════════════
// PLANNING
// ════════════════════════════════════════════════════════════
export const getMonPlanning        = ()               => api.get('/planning/mon-planning');
export const getPlanningParService = (serviceId, filtres = {}) => api.get(`/planning/service/${serviceId}`, { params: filtres });
export const getTousLesPlannings   = (filtres = {})   => api.get('/planning', { params: filtres });
export const createPlanning        = (data)           => api.post('/planning', data);
export const updatePlanning        = (id, data)       => api.patch(`/planning/${id}`, data);
export const deletePlanning        = (id)             => api.delete(`/planning/${id}`);

// ════════════════════════════════════════════════════════════
// DEMANDES DE REMPLACEMENT
// ════════════════════════════════════════════════════════════
export const getMesDemandes       = ()       => api.get('/demandes/mes-demandes');
export const getDemandesEnAttente = ()       => api.get('/demandes/en-attente');
export const getToutesDemandes    = ()       => api.get('/demandes');
export const createDemande        = (data)   => api.post('/demandes', data);
export const traiterDemande       = (id, data) => api.patch(`/demandes/${id}/statut`, data);

// ════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════════════════════════════
export const getMesNotifications    = ()    => api.get('/notifications');
export const getNombreNonLues       = ()    => api.get('/notifications/non-lues');
export const marquerNotificationLue = (id) => api.patch(`/notifications/${id}/lu`);

// ════════════════════════════════════════════════════════════
// MESSAGES
// ════════════════════════════════════════════════════════════
export const envoyerMessage     = (data) => api.post('/messages', data);
export const getMessagesRecus   = ()     => api.get('/messages/recus');
export const getMessagesEnvoyes = ()     => api.get('/messages/envoyes');
export const getNombreNonLus    = ()     => api.get('/messages/non-lus');
export const marquerMessageLu   = (id)  => api.patch(`/messages/${id}/lu`);