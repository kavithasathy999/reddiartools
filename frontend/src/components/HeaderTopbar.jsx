import { MdEmail } from "react-icons/md";
import { FaFacebookF, FaInstagram, FaYoutube, FaPinterestP } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function HeaderTopbar() {
  return (
    <div className="headertopbar">
      <div className="container">
        <div className="headertopbar--inner">
          <ul className="headertopbar--info">
            <li className="headerinfo--list">
              <a className="headerinfo--link headerinfo--email" href="mailto:contact@reddiartools.com">
                <MdEmail size={15} color="#e61c1c" />
                contact@reddiartools.com
              </a>
            </li>
          </ul>

          <div className="headertop--right">
            <div className="headertop--socials">
              <a href="#" className="headertop--sociallink" aria-label="Facebook">
                <FaFacebookF size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="X (formerly Twitter)">
                <FaXTwitter size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="Instagram">
                <FaInstagram size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}