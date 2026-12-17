import { contact } from "../content";
import { ChapterLabel, ExternalArrow, NewTab, step, type ChapterProps } from "./shared";

export default function Contact({ index }: ChapterProps) {
  return (
    <>
      <ChapterLabel index={index} />
      <div className="contact-main">
        <p className="one-more" style={step(1)}>One more thing.</p>
        <h2 style={step(2)}>Let&apos;s Build<br /><em>Together.</em></h2>
        <p style={step(3)}>Building a product or hiring for a role? Send me an email and tell me what you are working on.</p>
        <a className="draw-link" style={step(4)} href={`mailto:${contact.email}?subject=Let's%20build%20together`}>Start the conversation <ExternalArrow /></a>
      </div>
      <nav className="contact-list" aria-label="Contact links">
        <a href={`mailto:${contact.email}`} style={step(2)}><span>Email</span> <strong>{contact.email}</strong></a>
        <a href={contact.linkedin} style={step(3)} target="_blank" rel="noreferrer"><span>LinkedIn</span> <strong>Connect professionally <ExternalArrow /></strong><NewTab /></a>
        <a href={contact.github} style={step(4)} target="_blank" rel="noreferrer"><span>GitHub</span> <strong>Explore my code <ExternalArrow /></strong><NewTab /></a>
        <a href={contact.siteSource} style={step(5)} target="_blank" rel="noreferrer"><span>This site</span> <strong>Site source <ExternalArrow /></strong><NewTab /></a>
      </nav>
      <div className="availability" style={step(5)}><span className="status-dot" />{contact.availability}</div>
    </>
  );
}
