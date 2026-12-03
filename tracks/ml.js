TRACK("ml","Machine learning basics",["Foundations","Classic algorithms","NLP and transformers","Hands-on"],[
T("paradigms",0,"Types of learning",[
Q("Explain supervised, unsupervised and reinforcement learning with a practical example of each.",[
"Supervised: learn from labeled examples, e.g. spam detection or price prediction::label|spam|classif|regress|predict",
"Unsupervised: find structure in unlabeled data, e.g. customer segmentation or anomaly detection::unlabeled|cluster|segment|anomal",
"Reinforcement: an agent learns by reward from actions, e.g. game play, robotics, recommendations::reward|agent|action|environment",
"Mention self-supervised learning as how LLMs are pre-trained::self-supervised|pre-train|pretrain|next token"],
"Supervised learning trains on inputs paired with correct answers, such as emails labeled spam or not. Unsupervised learning finds structure without labels, such as grouping customers by behavior. Reinforcement learning has an agent act in an environment and learn from rewards, as in game playing or robotics. Large language models are pre-trained with self-supervision, predicting the next token from raw text.",
"Where does semi-supervised learning help in a real project?"),
Q("What are overfitting and underfitting, and how do you deal with each?",[
"Overfitting: fits training data, fails on new data (high variance)::overfit|training|variance|new data|generaliz",
"Underfitting: too simple to capture the pattern (high bias)::underfit|bias|simple",
"Detect by comparing training and validation performance::validation|compare|gap|learning curve",
"Fix overfitting with more data, regularization, simpler model, early stopping, cross-validation::regulariz|more data|early stopping|cross-valid|dropout"],
"An overfit model memorizes the training data and does poorly on new data, visible as a gap between training and validation scores. An underfit model is too simple and scores badly on both. For overfitting I add data, regularize, simplify the model or stop training earlier. For underfitting I add features or use a more expressive model.",
"Explain the bias-variance trade-off in one minute.")]),

T("metrics",0,"Model evaluation",[
Q("How do you evaluate a classification model, and why is accuracy often misleading?",[
"Accuracy fails on imbalanced classes::imbalanc|accuracy",
"Precision and recall, and the trade-off between them::precision|recall",
"F1 score, ROC AUC or PR AUC to summarize::f1|auc|roc",
"Confusion matrix and choosing the threshold from business cost::confusion|threshold|cost"],
"With 99 percent of transactions legitimate, a model that never flags fraud is 99 percent accurate and useless. So I look at the confusion matrix, precision and recall, and summarize with F1 or the area under the precision-recall curve. The decision threshold is chosen from the cost of each error type: a missed fraud usually costs more than a false alarm.",
"When would you optimize for recall over precision?"),
Q("How do you split data and validate a model properly?",[
"Train, validation and test sets; the test set is used once at the end::train|validation|test|hold",
"K-fold cross-validation for small data::cross-valid|k-fold|fold",
"Avoid leakage: fit preprocessing on training data only::leak|fit on train|training only",
"Stratify for imbalanced classes; split by time for time series::stratif|time|chronolog"],
"I hold out a test set that is touched only once at the end, and tune on a validation set or with k-fold cross-validation when data is limited. Preprocessing such as scaling is fitted on the training portion only, otherwise information leaks from the test data. Splits are stratified for imbalanced classes and chronological for time-dependent data.",
"Give an example of data leakage you have seen or can imagine.")]),

T("svm",1,"SVM and the kernel trick",[
Q("How does a support vector machine work, and what is the role of the kernel trick?",[
"Finds the hyperplane that separates classes with the maximum margin::margin|hyperplane",
"Support vectors are the points closest to the boundary that define it::support vector|closest",
"Kernel trick: computes similarity as if in a higher-dimensional space without transforming the data::kernel|higher|dimension|without",
"Common kernels (linear, RBF, polynomial); C and gamma control the fit::rbf|polynomial|linear|gamma| c "],
"An SVM looks for the boundary that separates the classes with the widest margin. Only the points nearest the boundary, the support vectors, determine it. When classes are not linearly separable, a kernel function measures similarity as if the data were mapped into a higher-dimensional space, without computing that mapping. The RBF kernel is the common default, tuned through C and gamma.",
"When would you choose an SVM over a tree-based model or a neural network?"),
Q("What are the practical strengths and weaknesses of SVMs?",[
"Strong on small to medium, high-dimensional data such as text::high-dimension|text|small|medium",
"Needs feature scaling::scal|normaliz",
"Training scales poorly to very large datasets::large|slow|scale poorly",
"No direct probabilities; less interpretable with non-linear kernels::probabilit|interpret"],
"SVMs do well on small and medium datasets with many features, such as text classification, and resist overfitting through the margin. They need scaled features, train slowly on very large datasets, and do not produce probabilities directly. With non-linear kernels the model is hard to interpret. For large tabular data I would usually try gradient boosting first.",
"What does the parameter C control?")]),

T("knn",1,"KNN and similarity",[
Q("Explain KNN. Does it need a training phase, and how does it predict?",[
"Lazy learner: no real training, it stores the data::lazy|no training|stores|memoriz",
"Predicts from the k nearest points: majority vote or average::nearest|vote|average|majority",
"Distance metric and feature scaling matter::distance|euclid|scal|cosine",
"Choose k by validation; prediction is slow on large data without an index::choose k|validation|slow|index"],
"KNN has no training phase beyond storing the data, which is why it is called a lazy learner. To predict, it finds the k closest stored points by a distance measure and takes the majority class, or the average for regression. Features must be scaled or large-valued ones dominate. Small k is noisy, large k blurs boundaries, so k is chosen by validation.",
"How does KNN relate to vector search in a RAG system?"),
Q("What is the curse of dimensionality, and how does it affect distance-based methods?",[
"In high dimensions points become roughly equally far apart::equally|far apart|distance|sparse",
"Nearest neighbors become less meaningful; more data is needed::meaningful|more data|neighbor",
"Reduce dimensions: PCA, feature selection, learned embeddings::pca|feature selection|embedding|reduc",
"Approximate nearest neighbor indexes for speed::approximate|ann|hnsw|index"],
"As dimensions grow, data becomes sparse and the distance to the nearest and farthest points converges, so nearest loses meaning for methods like KNN and clustering. The answers are reducing dimensions with feature selection or PCA, or using learned embeddings where distance carries meaning. For speed at scale, approximate nearest neighbor indexes replace exact search.",
"Why do embedding vectors with hundreds of dimensions still work for similarity search?")]),

T("nlp",2,"Text preprocessing",[
Q("What is the difference between stemming and lemmatization, and when do you prefer each?",[
"Stemming chops suffixes by rule; fast, may produce non-words::stem|suffix|rule|chop|non-word",
"Lemmatization returns the dictionary form using vocabulary and part of speech::lemma|dictionary|part of speech",
"Stemming for speed and recall in search; lemmatization when meaning or readability matters::search|speed|meaning|accura",
"Modern LLM pipelines use subword tokenization and usually skip both::subword|tokeniz|bpe|llm"],
"Stemming strips word endings with rules, so studies becomes studi: fast but crude. Lemmatization uses vocabulary and part of speech to return the real base word, so better becomes good: slower but accurate. I use stemming for keyword search where speed matters, and lemmatization when meaning matters. Transformer models use subword tokenization and need neither.",
"What is subword tokenization, and why do LLMs use it?"),
Q("Compare bag-of-words, TF-IDF and embeddings for representing text.",[
"Bag-of-words: word counts, ignores order and meaning::bag|count|order",
"TF-IDF: weights words that are frequent in a document but rare overall::tf-idf|tfidf|rare|weight",
"Embeddings: dense vectors that capture meaning and context::embedding|dense|meaning|semantic",
"Sparse methods are cheap and exact-match friendly; often combined with embeddings::sparse|exact|combin|hybrid"],
"Bag-of-words counts words and ignores order. TF-IDF improves on it by giving more weight to words that are frequent in one document but rare across the collection. Embeddings map text to dense vectors where similar meanings are close, even with different words. Sparse methods remain useful for exact terms, which is why hybrid search combines both.",
"Why can TF-IDF beat embeddings on some search tasks?")]),

T("transformer",2,"Transformers and attention",[
Q("Explain the Transformer architecture and the role of self-attention.",[
"Self-attention lets each token weigh every other token to build context::attention|weigh|context|every other",
"Processes tokens in parallel, unlike RNNs; handles long-range dependencies::parallel|rnn|long-range|long range",
"Positional encoding supplies word order::position",
"Stacked layers of multi-head attention and feed-forward networks with residual connections::multi-head|feed-forward|layer|residual"],
"A Transformer processes all tokens at once. In each layer, self-attention lets every token look at every other token and weigh how relevant each is, so the representation of bank reflects river or money nearby. Multiple heads capture different relationships. Since there is no recurrence, positional encodings supply order. Layers stack attention and feed-forward blocks with residual connections.",
"What is the difference between encoder-only, decoder-only and encoder-decoder models?"),
Q("How does an LLM generate text, and what do temperature and top-p do?",[
"Predicts a probability distribution over the next token, one token at a time::next token|probabilit|one token|autoregress",
"Temperature scales randomness: low is focused, high is varied::temperature|random",
"Top-p or top-k limit sampling to the most likely tokens::top-p|top-k|nucleus|top p",
"Context window limits input; output is not guaranteed factual::context window|factual|hallucinat"],
"A decoder model predicts a probability distribution for the next token given everything so far, picks one, appends it and repeats. Temperature reshapes that distribution: low values make output focused and repeatable, high values more varied. Top-p restricts sampling to the smallest set of tokens covering a probability mass. The model produces likely text, not verified facts.",
"Why can the same prompt give different answers, and how do you make output repeatable?")]),

T("pipeline",3,"Train a model in Python",[
Q("Walk me through Python code to preprocess a dataset, handle missing values and train a basic model.",[
"Load and inspect with pandas; split before fitting any transformation::pandas|split|train_test_split|inspect",
"Impute missing values: median or mode, or a missing flag::imput|median|mode|missing",
"Encode categoricals and scale numerics in a ColumnTransformer and Pipeline::encod|one-hot|scal|pipeline|columntransformer",
"Fit a baseline model, evaluate on held-out data with suitable metrics::baseline|evaluat|metric|cross"],
"I load the data with pandas, inspect types and missing values, and split into train and test first. Then I build a scikit-learn Pipeline: a ColumnTransformer that imputes and scales numeric columns and imputes and one-hot encodes categorical ones, followed by a model. I fit on the training set, evaluate on the test set with a metric suited to the problem, and cross-validate.",
"Why put preprocessing inside the Pipeline instead of doing it beforehand?"),
Q("How do you choose a model for a tabular problem, and how do you justify it?",[
"Start with a simple baseline: logistic or linear regression::baseline|logistic|linear",
"Tree ensembles (random forest, gradient boosting) are strong on tabular data::random forest|gradient boost|xgboost|tree",
"Compare with cross-validation on a metric tied to the business goal::cross-valid|metric|business",
"Weigh interpretability, latency, data size and maintenance::interpret|latency|maintain|data size"],
"I begin with a simple baseline such as logistic regression, because it is fast, interpretable and shows how hard the problem is. Then I try gradient boosting, which usually wins on tabular data. Candidates are compared by cross-validation on a metric tied to the business goal. The final choice also weighs interpretability, prediction latency and upkeep.",
"The complex model is 1 percent better than the simple one. Which do you ship?")])
]);
