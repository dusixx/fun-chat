import { Footer, Header, Main } from '@components';

const footer = new Footer();
const main = new Main();
const header = new Header(main.router);

document.body.append(header.node, main.node, footer.node);
