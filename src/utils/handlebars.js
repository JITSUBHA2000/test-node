import fs from "fs";
import path from "path";
import Handlebars from "handlebars";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const templateDir = path.join(__dirname, "../templates/emails");
const partialDir = path.join(templateDir, "partials");

const layoutDir = path.join(templateDir, "layouts");

// Register Partials
if (fs.existsSync(partialDir)) {
    fs.readdirSync(partialDir).forEach((file) => {
        if (file.endsWith(".hbs")) {
            const name = path.basename(file, ".hbs");
            const content = fs.readFileSync(
                path.join(partialDir, file),
                "utf8"
            );
            Handlebars.registerPartial(name, content);
        }
    });
}

export const renderTemplate = (templateName, data = {}) => {
    const templatePath = path.join(templateDir, `${templateName}.hbs`);
    const source = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(source);
    const bodyHtml = template(data);

    const mainLayoutPath = path.join(layoutDir, "main.hbs");
    if (fs.existsSync(mainLayoutPath)) {
        const layoutSource = fs.readFileSync(mainLayoutPath, "utf8");
        const layoutTemplate = Handlebars.compile(layoutSource);
        return layoutTemplate({ ...data, body: bodyHtml });
    }

    return bodyHtml;
};