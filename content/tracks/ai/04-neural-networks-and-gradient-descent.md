---
{
  "id": 4,
  "title": "Neural networks and gradient descent",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does gradient descent do?",
      "options": [
        "Randomises the weights",
        "Moves parameters in the direction that reduces the loss",
        "Adds more data"
      ],
      "answer": 1,
      "explanation": "It follows the negative gradient downhill."
    },
    {
      "question": "Why do neural networks need nonlinear activation functions?",
      "options": [
        "To make the model smaller",
        "To store data",
        "Without them, many layers collapse into one linear function"
      ],
      "answer": 2,
      "explanation": "Nonlinearity lets networks represent complex functions."
    },
    {
      "question": "What is the learning rate?",
      "options": [
        "The size of each update step",
        "The number of layers",
        "The accuracy"
      ],
      "answer": 0,
      "explanation": "Too large diverges and too small is slow."
    },
    {
      "question": "After one step of the worked example, what is w?",
      "options": [
        "3",
        "0.6",
        "-0.6"
      ],
      "answer": 1,
      "explanation": "w = 0 - 0.1 x (-6) = 0.6."
    },
    {
      "question": "Which hardware commonly accelerates training?",
      "options": [
        "Floppy drives",
        "Network switches",
        "GPUs"
      ],
      "answer": 2,
      "explanation": "GPUs perform parallel matrix operations efficiently."
    },
    {
      "question": "Which loss is typical for classification?",
      "options": [
        "Cross-entropy",
        "Mean squared error only",
        "Absolute pathname"
      ],
      "answer": 0,
      "explanation": "Cross-entropy measures the error of predicted probabilities."
    },
    {
      "question": "What does opt.zero_grad() do in the loop?",
      "options": [
        "Resets the weights",
        "Clears gradients from the previous step",
        "Stops training"
      ],
      "answer": 1,
      "explanation": "Gradients accumulate unless cleared."
    }
  ]
}
---

## In plain words

A neural network is a huge set of dials. Training is turning each dial a tiny amount in the direction that makes the answers less wrong, over and over.

## Learn

A **neural network** is a function built from layers of simple units. Each **neuron** computes a weighted sum of its inputs, adds a **bias**, and passes the result through a nonlinear **activation function** (such as ReLU, which outputs max(0, x)). Without the nonlinearity, stacked layers would collapse into one linear function. Layers learn increasingly abstract features: in an image model, early layers detect edges, later layers detect shapes and objects.

**Training** adjusts the weights to reduce a **loss function**, a number measuring how wrong the predictions are. The method is **gradient descent**: compute the **gradient** (the direction in which loss increases fastest) and move the weights a small step in the opposite direction. The step size is the **learning rate**. **Backpropagation** is the efficient algorithm that computes all gradients by applying the chain rule backwards through the network. In practice we use **mini-batches** of examples per step (stochastic gradient descent and its variants such as Adam) and repeat for many **epochs** (passes over the data).

Common architectures: **feed-forward** networks for tabular data, **convolutional networks (CNNs)** for images, **recurrent networks** for sequences (largely replaced by **transformers**). Training large models needs **GPUs** because the work is mostly matrix multiplication. Tuning choices (learning rate, depth, batch size, regularisation) strongly affect results; too high a learning rate makes the loss bounce or diverge, too low makes training slow.

## Worked example

Minimise f(w) = (w − 3)². The gradient is 2(w − 3). Start at w = 0 with learning rate 0.1. Step 1: gradient = −6, so w = 0 − 0.1 x (−6) = 0.6. Step 2: gradient = −4.8, so w = 0.6 + 0.48 = 1.08. The weight moves toward 3, and steps shrink as the gradient shrinks. A neural network does exactly this for millions of weights at once.

## Going deeper: losses, activations and a training loop

The **loss function** must match the task: **mean squared error** for regression, **cross-entropy** for classification. Common **activations**: ReLU for hidden layers, **sigmoid** to squash a single output into a probability, and **softmax** to turn several outputs into probabilities that sum to one. Techniques against overfitting include **dropout** (randomly ignoring units during training), **early stopping** (halting when validation loss rises) and more data. **Convolutional networks** slide small learned filters across an image, which shares weights and detects local patterns.

A minimal training loop in PyTorch shows the whole idea:

```python
import torch
from torch import nn

model = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 1))
loss_fn = nn.MSELoss()
opt = torch.optim.SGD(model.parameters(), lr=0.1)

for epoch in range(200):
    pred = model(X)           # forward pass
    loss = loss_fn(pred, y)   # how wrong are we?
    opt.zero_grad()           # clear old gradients
    loss.backward()           # backpropagation
    opt.step()                # update the weights
```

Watch the loss curve: a falling training loss with a rising validation loss means overfitting, and a loss that never moves usually means a learning rate that is far too small or large.

## Practice

1. Do two more steps of the worked example by hand.
2. Try learning rate 1.1 on the same function. What happens? (The updates overshoot and diverge.)
3. In PyTorch or TensorFlow, train a tiny network on a toy dataset and plot the loss over epochs.

## Common mistake

Treating a neural network as magic. It is a differentiable function fitted by repeated small corrections, and it fails in the same ways any fitted function can: bad data, overfitting and wrong objectives.
