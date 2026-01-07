async function checkUsername(username) {
    if(username.length>3) return true;
    else return false;
}

async function checkEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
    if(regex.test(email)) return true;
    else return false;
}

async function checkPassword(password) {
    if(password.length>=4) return true;
    else return false;
}

module.exports = {checkUsername,checkEmail,checkPassword}