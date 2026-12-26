//! THE ISSUER'S OWN TEXT on the terms page of each token psi issues
//! (`/token/<name>/terms`, drawn by `tokens_terms`): psi's own, and a
//! bond's.
//!
//! THE TEXTS ARE THE PACKAGE'S `terms/psi.md` AND `terms/bond.md`. They
//! are written in four forms of Markdown and no other: a heading (`#`,
//! `##`, `###`), a paragraph on one line, a point (`- `) and `**bold**`.
//! The terms page shows an issuer's text as plain paragraphs ("nothing in
//! it is markup"), so it is given [`plain`] here; psi's own page draws the
//! same two files with their forms (`ui/src/markdown.ts`, its Terms
//! section).
//!
//! The page takes that text from a file of the issuer's site in `sites`
//! (`/token/terms.txt`, `/token/<number>/terms.txt`). psi's site is kept in
//! Files, and what psi says of its tokens belongs to this package and
//! changes with it: so the text is given from here, and no file is read.
//! (The account `psi` of a chain that Genesis booted has such a file from
//! before this package, saying that psi has no contract: see the
//! package's README, "Installing where Genesis made psi".)

use psibase::services::tokens::TokenRow;
use psibase::AccountNumber;
use tokens_terms::{Chain, Name, TEXT_PATH};

/// What psi says of psi, as Markdown. Its section 1 is the issuer's own
/// summary, About PSI; the rest is what the service does.
pub const PSI_MD: &str = r####"# PSI Token Terms

- **Token:** psi
- **Issuer:** the account psi, which runs the psi service
- **Use:** fuel, the charge for what an account's transactions use of the network's resources

The token's settings on the chain and the rules of the psi service are what the network enforces. This document describes them and adds no promise of its own.

## 1. About PSI

### 1.1 A token distributed on evidence of work

Every blockchain requires a token for internal accounting that is not someone else's liability and that is widely distributed. The gold standard is Bitcoin, whose token supply is distributed by proof of work (POW). POW is evidence that someone, somewhere, consumed real resources: time, talent, compute and energy. In exchange, Bitcoin miners get a token that is not a claim against any of the resources spent to acquire it. Likewise, PSI is distributed on evidence of work: to those who produce blocks, who merge mine with Bitcoin, who mine to encourage faster WebAssembly engines, and who are willing to hold PSI for a long term. PSI can be used to buy fuel, which is consumed in proportion to network usage and provides a market means of rationing scarce resources.

### 1.2 A Bitcoin side-chain

Psinet is intended to be a Bitcoin side-chain. It is secured not only by the Byzantine fault tolerant consensus of 10 block producers but also by the aligned interest of Bitcoin miners, who earn additional mining rewards at almost no extra cost by merge mining Psinet. Once a critical 51% of Bitcoin miners are merge mining, they have a financial incentive to secure and subjectively enforce the Psinet BTC relay node.

### 1.3 Bitcoin on the network

PSI is auctioned every day for BTC, which enters the network through a smart contract that serves as a Bitcoin light client. This contract validates the Bitcoin block headers and Merkle proofs for every deposit of Bitcoin to the network. Bitcoin deposited to the network relies on the SmartKey service, which lets any Psinet application create new public keys and then request signatures with those keys. SmartKey signing services are blind to the fact that their signatures are incorporated into a Bitcoin multisig. They are not custodians of the Bitcoin, and they are bound by consensus, and by performance bonds posted in PSI, to sign only what consensus dictates.

### 1.4 Liquidity, and what is not promised

100% of the BTC received at auction is used to provide liquidity in the BTC/PSI market. The PSI terms of service make no guarantee that the Bitcoin cannot be hacked, and all BTC on the network, whether paid into an auction or only held there, shall be considered by all parties as nothing more than proof of work, with no promise of repayment or guarantee of redemption. Those holding the keys bear the same liability as other cloud key services, which industry standard limits to the signing fees paid or any performance bond posted.

## 2. The issuer

PSI is issued by the account psi, which runs the psi service, and by nobody else. The service's settings are public and are shown in the psi app: how many bonds each pool sells, how much PSI is sold for BTC each day, and the lines of the budget. Only the account psi can set them.

## 3. How PSI is sold and paid out

### 3.1 Bond pools

- At every full moon seven pools close, one for each term: bonds that mature 1, 3, 6, 12, 24, 60 and 120 moons later.
- Until a pool closes, anyone may pay PSI into it, as often as they like.
- **A payment cannot be taken back.**
- When a pool closes, the bonds it sells are divided among those who paid in, in proportion to what each paid. Everyone in a pool pays the same price for a bond.
- A pool takes at most one PSI for each bond it sells.
- A pool nobody paid into sells nothing. The bonds it had for sale are added to the next pool of the same term.
- The PSI paid into a pool goes to the issuer's reserves.

### 3.2 Bonds

- A bond is a token of its own, issued by psi and named for the day it matures. Each bond has terms of its own.
- From that day, whoever holds a bond at psi may redeem it for one PSI. Before that day it pays nothing.
- A bond pays no interest. What its buyer gains is the difference between the price paid and one PSI.

### 3.3 The daily BTC pool

- Every day a set amount of PSI is sold for BTC. During the day anyone may pay BTC into that day's pool.
- **A payment cannot be taken back.**
- When the day ends, the day's PSI is divided among those who paid in, in proportion to what each paid.
- A day nobody paid into sells nothing. Its PSI is added to the next day's pool.

### 3.4 The budget

- The budget is a list of lines. Each line pays a set amount of PSI a day to a set address.
- A line builds up by the second and is paid when anyone asks for it to be.

### 3.5 Reserves and new PSI

Redeemed bonds, the lines of the budget and the PSI sold for BTC are each paid out of the issuer's reserves first. PSI is newly issued only for what the reserves do not cover.

## 4. Accepting these terms

An account accepts these terms when it accepts PSI in the psi app, and whenever it pays into a pool.
"####;
/// What psi says of a bond, as Markdown, with `{name}` and `{date}` to fill in.
pub const BOND_MD: &str = r####"# PSI Bond Terms

- **Token:** {name}
- **Issuer:** the account psi, which runs the psi service
- **Matures:** {date} (UTC)
- **Pays:** one PSI for each bond, from the day it matures

The token's settings on the chain and the rules of the psi service are what the network enforces. This document describes them and adds no promise of its own.

## 1. Issue

- Only psi issues this bond.
- It is issued after a bond pool has closed, to an account that paid PSI into that pool and takes its share of the pool's bonds as tokens.
- A pool divides the bonds it sells among those who paid in, in proportion to what each paid, and takes at most one PSI for each bond.
- Bonds sold at different closings that mature on the same day are the same token.

## 2. Redemption

- From the day it matures, an account that holds the bond at psi may have it retired, and is paid one PSI for each bond.
- That PSI is paid out of the issuer's reserves first, and in newly issued PSI for what the reserves do not cover.
- Before that day psi pays nothing for the bond.
- A matured bond does not expire, and earns nothing more by waiting.

## 3. No interest

The bond pays no interest. What its buyer gains is the difference between the price paid for it and one PSI.

## 4. Holding and sending

The bond can be held and sent like any other token. It is redeemed by whoever holds it at psi on or after the day it matures.

## 5. The PSI it pays

The bond is redeemed in PSI and in nothing else. The PSI Token Terms apply to the PSI it pays.
"####;

/// A terms file as the plain text the terms page shows
/// (`tokens_terms::paragraphs`: a blank line ends a paragraph, a line
/// break stays one). A heading is a paragraph of its own, a point a line
/// that starts with a bullet, bold its words alone.
pub fn plain(markdown: &str) -> String {
    let mut out = String::with_capacity(markdown.len());
    for line in markdown.lines() {
        let line = line.trim_end();
        if let Some(heading) = line.strip_prefix('#') {
            out.push_str(heading.trim_start_matches('#').trim_start());
        } else if let Some(point) = line.strip_prefix("- ") {
            out.push_str("• ");
            out.push_str(point);
        } else {
            out.push_str(line);
        }
        out.push('\n');
    }
    out.replace("**", "")
}

/// What psi says of psi.
pub fn psi_text() -> String {
    plain(PSI_MD)
}

/// What psi says of the bond named `name`; None: not a bond's name.
pub fn bond_text(name: &str) -> Option<String> {
    let date = psi_core::bond_date(name)?;
    Some(
        plain(BOND_MD)
            .replace("{name}", name)
            .replace("{date}", &date),
    )
}

/// The chain as `tokens_terms` asks it, with psi's own text for psi's
/// tokens in place of a file of its site.
pub struct Issuer<C>(pub C);

impl<C: Chain> Chain for Issuer<C> {
    fn root_host(&self, host: &str) -> String {
        self.0.root_host(host)
    }
    fn token(&self, id: u32) -> Option<TokenRow> {
        self.0.token(id)
    }
    fn token_name(&self, id: u32) -> Option<Name> {
        self.0.token_name(id)
    }
    fn token_named(&self, issuer: AccountNumber, name: Name) -> Option<u32> {
        self.0.token_named(issuer, name)
    }
    fn site_text(&self, site: AccountNumber, path: &str) -> Option<String> {
        if site != psi::SERVICE {
            return self.0.site_text(site, path);
        }
        if path == TEXT_PATH {
            return Some(psi_text());
        }
        // One token's own text (`tokens_terms::text_path`): a bond has
        // one, by its name. Every other token of psi's has psi's text.
        let id: u32 = path
            .strip_prefix("/token/")?
            .strip_suffix("/terms.txt")?
            .parse()
            .ok()?;
        bond_text(&self.0.token_name(id)?.text()?)
    }
}
