import Foundation
import StoreKit

// The App Store half of window.LiesBusterStore.
//
// Each purchase returns the transaction exactly as Apple signed it (a JWS). The
// app sends that string to the server, which checks Apple's signature chain
// (base44/shared/appleReceipt.ts) before anything is unlocked. Nothing here can
// grant access, so a tampered build gains nothing.
@available(iOS 15.0, *)
final class StoreBridge {

    static let shared = StoreBridge()

    // Must match STORE_PRODUCTS in src/lib/iap.js and the auto-renewable
    // subscriptions in App Store Connect, in one subscription group.
    private let productIds = [
        "com.liesbuster.premium.weekly",
        "com.liesbuster.premium.monthly",
        "com.liesbuster.premium.yearly"
    ]

    private var updatesTask: Task<Void, Never>?

    // Renewals and purchases made on another device arrive here. Finishing them
    // is what stops StoreKit re-delivering the same transaction on every launch.
    func start() {
        updatesTask = Task {
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
            }
        }
    }

    func handle(method: String, args: [Any], done: @escaping (Bool, Any) -> Void) {
        switch method {
        case "products":
            Task { await loadProducts(done) }
        case "purchase":
            guard let productId = args.first as? String else {
                done(false, ["message": "No plan was named"])
                return
            }
            Task { await purchase(productId, done) }
        case "restore":
            Task { await restore(done) }
        case "introOfferEligible":
            guard let productId = args.first as? String else {
                done(true, NSNull())
                return
            }
            Task { await introOfferEligible(productId, done) }
        default:
            done(false, ["message": "Unknown store method"])
        }
    }

    private func loadProducts(_ done: @escaping (Bool, Any) -> Void) async {
        do {
            let products = try await Product.products(for: productIds)
            let list: [[String: Any]] = products.map { ["id": $0.id, "displayPrice": $0.displayPrice] }
            done(true, list)
        } catch {
            done(false, ["message": error.localizedDescription])
        }
    }

    private func purchase(_ productId: String, _ done: @escaping (Bool, Any) -> Void) async {
        do {
            guard let product = try await Product.products(for: [productId]).first else {
                done(false, ["message": "That plan is not available in the store"])
                return
            }
            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                switch verification {
                case .verified(let transaction):
                    await transaction.finish()
                    done(true, ["jws": verification.jwsRepresentation])
                case .unverified:
                    done(false, ["message": "The store could not verify that purchase"])
                }
            case .userCancelled:
                done(false, ["message": "Purchase cancelled"])
            case .pending:
                done(false, ["message": "The purchase is pending approval"])
            @unknown default:
                done(false, ["message": "The store could not complete that purchase"])
            }
        } catch {
            done(false, ["message": error.localizedDescription])
        }
    }

    // Everything this Apple account is currently entitled to. Each one is sent
    // to the server, which checks it with Apple before granting anything.
    private func restore(_ done: @escaping (Bool, Any) -> Void) async {
        try? await AppStore.sync()
        var transactions: [[String: Any]] = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.revocationDate == nil {
                transactions.append(["jws": result.jwsRepresentation])
            }
        }
        done(true, transactions)
    }

    private func introOfferEligible(_ productId: String, _ done: @escaping (Bool, Any) -> Void) async {
        do {
            guard let product = try await Product.products(for: [productId]).first,
                  let subscription = product.subscription else {
                done(true, NSNull())
                return
            }
            done(true, subscription.isEligibleForIntroOffer)
        } catch {
            done(true, NSNull())
        }
    }
}