export default (...roles) => (req,res,next) => roles.includes(req.user?.role) ? next() : res.status(403).json({message:'You are not authorised to perform this action'});
