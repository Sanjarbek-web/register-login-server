require("dotenv").config();
const http = require("http");
const readDb = require("./utils/readFile");
const writeDb = require("./utils/writeFile");
const { checkEmail, checkUsername, checkPassword } = require("./utils/validator");

const server = http.createServer((req, res) => {
    let url = req.url.toLowerCase();
    let method = req.method.toUpperCase();

    if (url.startsWith("/api")) {
        if (url === "/api/auth/register" && method === "POST") {
            let body = "";
            req.on("data", chunk => body += chunk);
            req.on("end", async () => {
                let users = await readDb("users.json");
                let newUser = JSON.parse(body);
                
                if (!(await checkUsername(newUser.username))) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "Username must be longer than 3 characters",
                        status: 400
                    }));
                }
                if (!(await checkEmail(newUser.email))) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "Invalid email format",
                        status: 400
                    }));
                }
                if (!(await checkPassword(newUser.password))) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "Password must be at least 4 characters",
                        status: 400
                    }));
                }
                let checkUser = users.some(user => user.email === newUser.email);
                if (checkUser) {
                    res.writeHead(409, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "User already exists",
                        status: 400
                    }));
                }
                newUser = {
                    id: users.length ? users.at(-1).id + 1 : 1,
                    ...newUser,
                    createdAt: new Date().toLocaleString()
                };
                users.push(newUser);
                await writeDb("users.json", users);

                res.writeHead(201, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    message: "User successfully registered",
                    status: 201
                }));
            });
        }
        if (url === "/api/auth/login" && method === "POST") {
            let body = "";

            req.on("data", chunk => body += chunk);

            req.on("end", async () => {
                let user = JSON.parse(body);
                let users = await readDb("users.json");

                let findUser = users.find(u => u.email === user.email);
                if (!findUser) {
                    res.writeHead(404, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "User not found",
                        status: 404
                    }));
                }
                if (findUser.password !== user.password) {
                    res.writeHead(401, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({
                        message: "Incorrect password",
                        status: 400
                    }));
                }

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({
                    message: "User successfully logged in",
                    status: 200
                }));
            });
        }
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
    console.log(`Server is running on ${PORT}-port`)
);  

