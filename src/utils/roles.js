
const rolesWeights = {
    "ADMIN": 3,
    "DIRECTOR": 2,
    "MUSICIAN": 1
}

export const roles = Object.keys(rolesWeights);

export function hasRole(user, requiredRole) {
    if (!user) return false;

    const requiredWeight = rolesWeights[requiredRole];
    const userWeight = rolesWeights[user.role];
    return userWeight >= requiredWeight;
}

export function getUserRole(user) {
    if (!user) return;
    return user.role;
}