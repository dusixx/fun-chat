import { FooterSection } from '../sections/footer/footer.ts';
import { HeaderSection, MainSection } from '../sections/index.ts';

const mainSection = new MainSection();
const header = new HeaderSection(mainSection.router);
const footer = new FooterSection();

document.body.append(header.node, mainSection.node, footer.node);
