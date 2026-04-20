Rails.application.routes.draw do
  root "pages#home"

  # Auth
  get    "/signup",  to: "registrations#new",     as: :signup
  post   "/signup",  to: "registrations#create"
  get    "/login",   to: "sessions#new",           as: :login
  post   "/login",   to: "sessions#create"
  delete "/logout",  to: "sessions#destroy",       as: :logout

  # Dashboard (authenticated)
  namespace :dashboard do
    root "overview#index"
    resources :champions, only: [:index, :new, :create, :edit, :update, :destroy]
    resources :artifacts, only: [:create, :update, :destroy]
    resources :teams, only: [:index, :new, :create, :edit, :update, :destroy]
    resource  :account,  only: [:show, :edit, :update]
    resource  :dungeon_progress, only: [:show, :edit, :update]
    resource  :great_hall_bonus, only: [:show, :edit, :update]
  end

  # Public armory
  scope "/u/:username" do
    get "/",                    to: "armory#show",   as: :armory
    get "/team/:share_token",   to: "armory#team",   as: :armory_team
  end

  # AI advice
  post "/ai/team_advice", to: "ai#team_advice"

  # Data corrections
  resources :data_correction_requests, only: [:create]

  # Champion search API (for builder autocomplete)
  get "/api/champions", to: "api/champions#index"
  get "/api/champions/:id", to: "api/champions#show"
end
