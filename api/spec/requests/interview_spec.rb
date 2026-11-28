require "rails_helper"

RSpec.describe "Interview questions", type: :request do
  let(:user) { create(:user, :onboarded) }
  let(:headers) { auth_headers(user) }

  def question(**attrs)
    InterviewQuestion.create!({ track: "react", seniorities: %w[junior], question_en: "Q?", question_vi: "H?", tips_vi: "Mẹo",
                                answer_en: "Answer.", answer_vi: "Trả lời.", key_phrases: %w[answer], status: "published" }.merge(attrs))
  end

  before do
    question(slug: "react-junior")
    question(slug: "js-fresher", track: "javascript", seniorities: %w[intern fresher])
    question(slug: "db-senior", track: "database", seniorities: %w[senior])
    question(slug: "hidden-draft", status: "draft")
  end

  def slugs(params = {})
    get "/api/v1/interview/questions", params: params, headers: headers
    json["data"].map { |q| q["slug"] }
  end

  it "requires sign-in" do
    get "/api/v1/interview/questions"
    expect(response).to have_http_status(:unauthorized)
  end

  it "lists published questions only, with tips, model answers and key phrases" do
    expect(slugs).to match_array(%w[react-junior js-fresher db-senior])
    expect(json["data"].first.keys).to include("question_en", "question_vi", "tips_vi", "answer_en", "answer_vi", "key_phrases", "audio_url")
  end

  it "filters by a track, a track group and a seniority" do
    expect(slugs(track: "react")).to eq(%w[react-junior])
    expect(slugs(track: "frontend")).to match_array(%w[react-junior js-fresher])
    expect(slugs(track: "backend")).to eq(%w[db-senior])
    expect(slugs(seniority: "fresher")).to eq(%w[js-fresher])
    expect(slugs(track: "frontend", seniority: "senior")).to be_empty
    expect(slugs(track: "nonsense")).to match_array(%w[react-junior js-fresher db-senior])
  end

  it "summarises counts per track and seniority" do
    get "/api/v1/interview/summary", headers: headers
    expect(json["data"]["tracks"]["react"]).to include("junior" => 1, "senior" => 0)
    expect(json["data"]["groups"]["frontend"]).to include("react", "javascript")
  end

  it "validates tracks and seniorities" do
    expect { question(slug: "bad", track: "cobol") }.to raise_error(ActiveRecord::RecordInvalid)
    expect { question(slug: "bad2", seniorities: %w[wizard]) }.to raise_error(ActiveRecord::RecordInvalid)
  end

  it "lets admins manage questions" do
    admin = create(:user, :admin)
    post "/api/v1/admin/interview", params: { question: { track: "oop", seniorities: %w[junior senior], question_en: "What is SOLID?", question_vi: "SOLID là gì?",
                                                          tips_vi: "Nêu 5 nguyên lý.", answer_en: "SOLID is five principles.", answer_vi: "SOLID là năm nguyên lý.",
                                                          key_phrases: [ "five principles" ], status: "draft" } }, headers: auth_headers(admin), as: :json
    expect(response).to have_http_status(:created)
    expect(json["data"]).to include("slug" => "what-is-solid", "seniorities" => %w[junior senior])
    get "/api/v1/admin/interview", headers: headers
    expect(response).to have_http_status(:forbidden)
  end
end
