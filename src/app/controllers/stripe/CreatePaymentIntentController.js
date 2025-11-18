import Stripe from "stripe";
import * as Yup from "yup";
import "dotenv/config";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("❌ STRIPE_SECRET_KEY está faltando no .env!");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

function calculateOrderAmount(items) {
  if (!Array.isArray(items)) return 0;

  const total = items.reduce((acc, current) => {
    const price = Number(current.price) || 0;
    const quantity = Number(current.quantity) || 0;
    return acc + price * quantity;
  }, 0);

  return Math.round(total);
}

class CreatePaymentIntentController {
  async store(request, response) {
    console.log("➡️ Requisição recebida:", request.body);

    const schema = Yup.object().shape({
      products: Yup.array()
        .of(
          Yup.object().shape({
            id: Yup.number().required().min(1),
            quantity: Yup.number().required().min(1),
            price: Yup.number().required().min(0),
          })
        )
        .required(),
    });

    try {
      await schema.validate(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: "Dados inválidos", details: err.errors });
    }

    const { products } = request.body;
    const amount = calculateOrderAmount(products);

    if (amount <= 0) {
      return response.status(400).json({ error: "Valor total inválido" });
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: "brl",
        automatic_payment_methods: { enabled: true },
      });

      return response.json({
        clientSecret: paymentIntent.client_secret,
        amount,
        message: "Pagamento criado com sucesso",
      });
    } catch (err) {
      return response.status(500).json({
        error: "Erro ao criar pagamento",
        details: err.message,
      });
    }
  }
}

export default new CreatePaymentIntentController();
