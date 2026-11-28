import { NewsletterForm } from "./NewsletterForm";

export function Newsletter() {
    return (
        <section className="px-6 py-24 md:px-10">
            <div className="mx-auto flex max-w-5xl flex-col items-center rounded-2xl bg-[#111827] px-6 py-14 text-center text-white">
                <h2 className="font-serif text-3xl md:text-4xl">Stay Inspired</h2>
                <p className="mt-3 max-w-xl text-sm text-gray-400 md:text-base">
                    Join our newsletter and be the first to discover new destinations, exclusive
                    offers, and travel inspiration.
                </p>
                <div className="mt-8 flex w-full justify-center">
                    <NewsletterForm variant="banner" />
                </div>
                <p className="mt-6 text-xs text-gray-500">
                    By subscribing, you agree to our Privacy Policy and consent to receive updates.
                </p>
            </div>
        </section>
    );
}