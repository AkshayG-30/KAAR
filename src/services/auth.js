// Mock personas representing SAP user roles
export const PERSONAS = {
  manager: {
    id: 'Sarah.Mitchell@northfield.com',
    name: 'Sarah Mitchell',
    role: 'Warranty Manager',
    permissions: ['read', 'write', 'assign', 'resolve', 'escalate', 'approve']
  },
  analyst: {
    id: 'James.Patel@northfield.com',
    name: 'James Patel',
    role: 'Warranty Analyst',
    permissions: ['read', 'write', 'assign', 'comment']
  },
  viewer: {
    id: 'Rebecca.Chen@northfield.com',
    name: 'Rebecca Chen',
    role: 'Finance Controller',
    permissions: ['read', 'comment', 'approve']
  }
};

let currentPersona = PERSONAS.manager;

export function getCurrentUser() {
  return currentPersona;
}

export function setCurrentUser(personaKey) {
  currentPersona = PERSONAS[personaKey] || PERSONAS.manager;
}

export function hasPermission(permission) {
  return currentPersona.permissions.includes(permission);
}

export function canAssign()  { return hasPermission('assign'); }
export function canResolve() { return hasPermission('resolve'); }
export function canApprove() { return hasPermission('approve'); }
