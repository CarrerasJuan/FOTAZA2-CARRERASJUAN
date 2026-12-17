// Restringe acceso por rol (ej. "validator") devolviendo 403 si no coincide
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        const currentUser = req.currentUser;

        if (!currentUser) {
            return res.status(401).json({
                message: "Debes iniciar sesión para acceder a este recurso."
            });
        }

        if (!allowedRoles.includes(currentUser.role)) {
            if (req.accepts("html")) {
                return res.status(403).send("No tienes permisos suficientes para acceder a este recurso.");
            }

            return res.status(403).json({
                message: "No tienes permisos suficientes para realizar esta acción."
            });
        }

        return next();
    };
};

module.exports = requireRole;
