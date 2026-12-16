import { contact } from "../content";

export default function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title" className="contact-cta" data-reveal="line">
          <a href={`mailto:${contact.email}`}>{contact.cta}</a>
        </h2>
        <ul className="contact-list" role="list" data-reveal="">
          <li>
            <span className="contact-kind">Email</span>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </li>
          <li>
            <span className="contact-kind">GitHub</span>
            <a href={contact.github}>github.com/IvayloNanev</a>
          </li>
          <li>
            <span className="contact-kind">LinkedIn</span>
            <a href={contact.linkedin}>LinkedIn profile</a>
          </li>
        </ul>
      </div>
    </section>
  );
}
