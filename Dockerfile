# Dockerfile
#
# Qué hace esto: construye la "imagen" (la receta) que docker-compose usa para crear
# el contenedor "api". Son pasos simples: instalar dependencias, copiar el código,
# compilar TypeScript, y decir cómo arrancar.

FROM node:20-alpine

WORKDIR /app

# Copiamos primero solo package.json para aprovechar el cache de Docker
# (si no cambias dependencias, no vuelve a instalar todo cada vez)
COPY package*.json ./
RUN npm install

# Ahora sí copiamos el resto del código
COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
