import { SKUS as ALL } from '../../js/net/catalog.js';
const by = s => ALL.filter(x => x.sub === s).map(x => x.id);
export const SKUS = { routers: by('routers'), switches: by('switches').filter(k => k !== 'PT-Bridge'), all: ALL.map(x => x.id) };
export const IOT_LIST = ALL.filter(x => x.iot).map(x => x.iot);
