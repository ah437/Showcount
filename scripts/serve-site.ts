// Serves dist-site the way GitHub Pages does, under a folder, for the browser tests
import Fastify from 'fastify'; import files from '@fastify/static'; import { fileURLToPath } from 'node:url';
const app = Fastify(); await app.register(files, { root: fileURLToPath(new URL('../dist-site', import.meta.url)), prefix: '/Showcount/' }); await app.listen({ port: 8099 });
