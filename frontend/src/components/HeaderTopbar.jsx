import { MdEmail } from "react-icons/md";
import { FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaPinterestP } from "react-icons/fa";

export default function HeaderTopbar() {
  return (
    <div className="headertopbar">
      <div className="container">
        <div className="headertopbar--inner">
          <ul className="headertopbar--info">
            <li className="headerinfo--list">
              <a className="headerinfo--link headerinfo--email" href="mailto:reddiar@gmail.com">
                <MdEmail size={15} color="#e61c1c" />
                reddiar@gmail.com
              </a>
            </li>
          </ul>

          <div className="headertop--right">
            <div className="headertop--socials">
              <a href="#" className="headertop--sociallink" aria-label="Facebook">
                <FaFacebookF size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="Twitter">
                <FaTwitter size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="Instagram">
                <FaInstagram size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="YouTube">
                <FaYoutube size={13} />
              </a>
              <a href="#" className="headertop--sociallink" aria-label="Pinterest">
                <FaPinterestP size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}