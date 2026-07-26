import fs from "fs";
import path from "path";
import Handlebars from "handlebars";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const templateDir = path.join(__dirname, "../templates/emails");
const partialDir = path.join(templateDir, "partials");

// Register Partials
fs.readdirSync(partialDir).forEach((file) => {

    const name = path.basename(file, ".hbs");

    const content = fs.readFileSync(
        path.join(partialDir, file),
        "utf8"
    );

    Handlebars.registerPartial(name, content);
});

export const renderTemplate = (templateName, data = {}) => {

    const source = fs.readFileSync(
        path.join(templateDir, `${templateName}.hbs`),
        "utf8"
    );

    const template = Handlebars.compile(source);

    return template(data);
};