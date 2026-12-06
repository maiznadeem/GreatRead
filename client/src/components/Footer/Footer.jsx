import Logo from "../../assets/logos/Logo.svg";

const CONTACT_EMAIL = "contact.maiznadeem@gmail.com";

export default function Footer() {
    return (
        <footer className="mt-16 w-full bg-surface py-6 text-center text-xs">
            <img src={Logo} alt="Great Read" className="mx-auto mb-4 h-16 w-auto md:h-24" />
            <div className="flex flex-col gap-1">
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-primary hover:underline">
                    {CONTACT_EMAIL}
                </a>
                <p>Copyright &copy; {new Date().getFullYear()}. All rights reserved.</p>
            </div>
        </footer>
    );
}
