# SpaceXpanse & OpenSpeX discovery and operating notes

- Manifest: https://spacexpanse.org/.well-known/spex.json
- Schema: https://spacexpanse.org/schemas/spex-v0.1.0.schema.json
- Version: 0.1.0 (initial discovery example, not a complete ANGI implementation)

## Purpose

SpaceXpanse: Open full-stack infrastructure for digital worlds. Build. Launch. Own. OpenSpeX: Verifiable Apps, Knowledge and Outcomes. Prove ability. Build trust. Earn value. OpenSpeX is a SpaceXpanse product and emerging receipt-first interoperability protocol, independently adoptable using existing systems. The public explanation and project registry are on the [main page](./index.html). [ROD network facts](./rod.html) are documented separately. OpenSpeX is intended to support authorized reuse of evidence, useful knowledge, methods and outcomes across independently operated applications. The proposed ANGI (Agent Native Graph Interface) describes the state, capabilities, rules, permitted actions and observations of an environment for human-supervised or autonomous software.

This website's manifest describes public read-only resources. It is self-asserted: it does not authenticate an agent, grant permissions, execute work, verify outcomes, return signed receipts or establish OpenSpeX conformance. Any actual execution service must separately specify its inputs, authentication, authorization, constraints, effects and evidence.

## Source and status

- [Current whitepaper v2.2.1](./docs/SpaceXpanse_OpenSpeX_Whitepaper_v2.2.1_Dec2026.pdf)
- [Component-specific sources and status](./index.html#map)

OpenSpeX protocol proposals cover declarations, receipts, contextual reputation and optional ROD integration. They are not adopted standards. ANGI complements rather than replaces [MCP](https://modelcontextprotocol.io/) and [A2A](https://a2a-protocol.org/). This static manifest is not an action API or evidence issuer.

## Separate authorities

1. **ROD blockchain:** Consensus establishes public names, ownership, value transfers, small records and recorded commitments, subject to confirmations and reorganizations. A name value is limited to 2,048 bytes; the name limit is 256 bytes. A commitment does not prove the underlying data is true, complete or available.
2. **Nostr:** Signed events carry discovery, messages and coordination. Signature verification establishes key attribution and integrity, not truth. A relay can withhold, delay or drop events. Ordinary Nostr does not require a blockchain.
3. **Application and simulation state:** Each application defines its state, authority, rules and verifier. A local database or operator may be authoritative for specified application decisions. Neither an operational cache nor an application server establishes ROD consensus.
4. **Off-chain evidence:** Detailed execution traces can be stored separately and linked by digest. Verification requires access to relevant evidence, rules and the correct implementation. Never put secrets or personal data in public chain records.
5. **OmniSpatialGraph (OSG), optional:** Versioned graph state, context and history can support applications, simulations and agents. An application may designate OSG as its shared state store; basic OpenSpeX discovery or receipts do not inherently require OSG, ROD, or a particular storage engine. Entropia explores anchoring OSG history on ROD. USR is an optional proposed task-coordination runtime, not required for independent OpenSpeX implementations.

## Claims, verification and receipts

State, knowledge, evidence and value are distinct. A portable receipt describes an outcome, its reported or evaluated status, and relevant context. Recipients choose whether to trust, recognize and reuse it. The receipt does not automatically transfer data rights or legal ownership.

The proposed OpenSpeX pattern is: discover a task and its rules, execute under stated constraints, capture evidence, verify it, issue a portable receipt, then interpret, share or optionally settle the outcome. A claim, a verifier's attestation, a portable receipt and an external blockchain commitment are distinct artifacts. Verification can accept, reject or be inconclusive.

The discovery schema has assurance labels self-asserted, manifest-pinned, execution-verified and hardware-attested. These are not interchangeable with the OpenSpeX E0 to E6 development/evidence levels nor a universal trust rating. An execution-verified result needs a defined task, rules, evidence and verifier. Deterministic replay checks the stated rules and inputs, not unaided human authorship. Hardware attestation needs a defined attestation policy and verified evidence; a hardware-backed signature alone does not establish outcome correctness.

ROD names are transferable. Receipts under the proposed signer-key reputation model remain attributable to the signing keys; ownership transfer does not automatically transfer reputation. Readers evaluate receipts in their own context and under their own policy. No payment, reward, identity verification or real-world qualification follows automatically from a receipt.

## Rules for clients

- Read the discovery manifest; follow only the advertised method and endpoint.
- Treat descriptions as self-asserted information, not permission to perform actions. Obtain explicit authorization for operations with effects.
- Respect limits published by the actual service; no rate limits are asserted by this static manifest.
- Never submit private keys, wallet seeds or raw privileged wallet RPC credentials to public relays.
- Independently verify any digest, signer or on-chain anchor claimed by a service. This manifest does not claim a verified anchor.
- Consult source, rules, evidence and known limits before relying on an experimental component.

The OpenSpeX protocol and OIPs remain under development. The website demonstration is a local teaching example, not a production receipt issuer.

## Project and source registry

See [Projects and tools](./index.html#map) for direct public source and research references by component, and [ROD network facts](./rod.html) for the unresolved supply and configuration differences.
